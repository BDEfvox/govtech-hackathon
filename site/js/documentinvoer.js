(function (root) {
  var CS = root.CS = root.CS || {};

  // Leest Word (.docx), PDF en geplakte tekst in de browser, zonder netwerk en zonder bibliotheken.
  // Alleen de tekst wordt gelezen; het bestand wordt niet bewaard of verstuurd.
  // Een taalmodel (via CS.vertaler, alleen als dat beschikbaar is) mag alleen velden VOORSTELLEN;
  // de gebruiker bevestigt en de vaste regels (indeling.js) beslissen daarna. Zonder taalmodel: trefwoorden.

  var MAX_BESTAND = 50 * 1024 * 1024;
  var MAX_UITGEPAKT = 32 * 1024 * 1024;
  var MAX_TEKST = 40000;          // tekens die naar het voorstel gaan
  var STUK = 3800;                // vertaler.js kapt af op 4000 tekens
  var MAX_STUKKEN = 8;

  var M_OUD_DOC = 'Dit is een oud Word-bestand (.doc). Sla het op als .docx of plak de tekst.';
  var M_WACHTWOORD = 'Dit bestand is met een wachtwoord beveiligd. Sla het zonder wachtwoord op of plak de tekst.';
  var M_KAPOT = 'Dit is geen geldig bestand, of het is beschadigd. Sla het opnieuw op of plak de tekst.';
  var M_GROOT = 'Dit bestand is te groot. Plak alleen het relevante deel van de tekst.';
  var M_TYPE = 'Dit bestandstype wordt niet ondersteund. Kies een .docx of .pdf, of plak de tekst.';
  var M_GEEN_TEKST = 'In dit bestand is geen leesbare tekst gevonden. Het is mogelijk een scan (beelden herkennen we niet) of gebruikt een lettertype dat we niet kunnen lezen. Plak de tekst in het tekstvak.';
  var M_STROOM = 'Uw browser kan dit bestand niet uitpakken. Plak de tekst in het tekstvak.';

  function fout(t) { var e = new Error(t); e.documentFout = true; return e; }

  function schoon(t) {
    return String(t || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ')
      .replace(/[ \t ]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }

  // ---------- inflate (zip-onderdelen en PDF-streams) ----------

  async function inflate(u8, formaat) {
    if (typeof DecompressionStream === 'undefined') throw fout(M_STROOM);
    var ds = new DecompressionStream(formaat);
    var w = ds.writable.getWriter();
    var schrijf = w.write(u8).then(function () { return w.close(); }).catch(function () {});
    var r = ds.readable.getReader(), delen = [], totaal = 0;
    try {
      for (;;) {
        var x = await r.read();
        if (x.done) break;
        totaal += x.value.length;
        if (totaal > MAX_UITGEPAKT) { try { await r.cancel(); } catch (e) {} throw fout(M_GROOT); }
        delen.push(x.value);
      }
    } catch (e) { if (e && e.documentFout) throw e; throw fout(M_KAPOT); }
    await schrijf;
    var uit = new Uint8Array(totaal), o = 0;
    delen.forEach(function (d) { uit.set(d, o); o += d.length; });
    return uit;
  }

  // ---------- DOCX ----------

  function zipItems(u8) {
    var d = new DataView(u8.buffer, u8.byteOffset, u8.byteLength), p = -1;
    for (var i = u8.length - 22; i >= Math.max(0, u8.length - 22 - 65535); i--) {
      if (d.getUint32(i, true) === 0x06054b50) { p = i; break; }
    }
    if (p < 0) throw fout(M_KAPOT);
    var aantal = d.getUint16(p + 10, true), o = d.getUint32(p + 16, true), items = {}, dec = new TextDecoder('utf-8');
    for (var n = 0; n < aantal; n++) {
      if (o + 46 > u8.length || d.getUint32(o, true) !== 0x02014b50) throw fout(M_KAPOT);
      var vlag = d.getUint16(o + 8, true), methode = d.getUint16(o + 10, true);
      var gcomp = d.getUint32(o + 20, true), gonc = d.getUint32(o + 24, true);
      var nl = d.getUint16(o + 28, true), el = d.getUint16(o + 30, true), cl = d.getUint16(o + 32, true);
      var lokaal = d.getUint32(o + 42, true);
      if (gcomp === 0xFFFFFFFF || gonc === 0xFFFFFFFF || lokaal === 0xFFFFFFFF) throw fout(M_GROOT);
      items[dec.decode(u8.subarray(o + 46, o + 46 + nl)).replace(/^\/+/, '')] = { methode: methode, gcomp: gcomp, gonc: gonc, lokaal: lokaal, versleuteld: (vlag & 1) === 1 };
      o += 46 + nl + el + cl;
    }
    return items;
  }

  async function zipLees(u8, items, naam) {
    var e = items[naam];
    if (!e) return null;
    if (e.versleuteld) throw fout(M_WACHTWOORD);
    if (e.gonc > MAX_UITGEPAKT) throw fout(M_GROOT);
    var d = new DataView(u8.buffer, u8.byteOffset, u8.byteLength);
    if (e.lokaal + 30 > u8.length || d.getUint32(e.lokaal, true) !== 0x04034b50) throw fout(M_KAPOT);
    var start = e.lokaal + 30 + d.getUint16(e.lokaal + 26, true) + d.getUint16(e.lokaal + 28, true);
    if (start + e.gcomp > u8.length) throw fout(M_KAPOT);
    var data = u8.subarray(start, start + e.gcomp);
    if (e.methode === 0) return data;
    if (e.methode !== 8) throw fout(M_KAPOT);
    return inflate(data, 'deflate-raw');
  }

  function decodeerEntiteiten(s) {
    return s.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);/g, function (m, e) {
      var t = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
      if (t[e]) return t[e];
      var n = e.charAt(1) === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
      try { return String.fromCodePoint(n); } catch (x) { return ''; }
    });
  }

  function tekstUitWordXml(xml) {
    var uit = '';
    var re = /<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:tab\s*\/>|<w:br\s*\/>|<w:cr\s*\/>|<\/w:p>|<\/w:tc>/g, m;
    while ((m = re.exec(xml))) {
      if (m[1] !== undefined) uit += decodeerEntiteiten(m[1]);
      else if (m[0].indexOf('w:tab') === 1 || m[0] === '</w:tc>') uit += '\t';
      else uit += '\n';
    }
    return uit;
  }

  async function leesDocx(u8) {
    // Een wachtwoord-docx is een OLE-bestand, geen zip.
    if (u8.length > 8 && u8[0] === 0xD0 && u8[1] === 0xCF && u8[2] === 0x11 && u8[3] === 0xE0) throw fout(M_WACHTWOORD);
    var items = zipItems(u8);
    if (items['EncryptedPackage']) throw fout(M_WACHTWOORD);
    var hoofd = await zipLees(u8, items, 'word/document.xml');
    if (!hoofd) throw fout(M_KAPOT);
    var dec = new TextDecoder('utf-8');
    var tekst = tekstUitWordXml(dec.decode(hoofd));
    // Voetnoten en koptekst bevatten zelden eisen, maar wel eens een toelichting: alleen voetnoten meenemen.
    var vn = await zipLees(u8, items, 'word/footnotes.xml');
    if (vn) { var f = schoon(tekstUitWordXml(dec.decode(vn))); if (f) tekst += '\n' + f; }
    return tekst;
  }

  // ---------- PDF (eenvoudige tekst-PDF's; geen OCR) ----------

  var WIN = null;
  function latin1(u8) {
    var s = '', CH = 8192;
    for (var i = 0; i < u8.length; i += CH) s += String.fromCharCode.apply(null, u8.subarray(i, i + CH));
    return s;
  }
  function bytesVan(s) { var u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i) & 255; return u; }
  function winAnsi(bytes) {
    if (WIN === null) { try { WIN = new TextDecoder('windows-1252'); } catch (e) { WIN = false; } }
    if (WIN) return WIN.decode(bytes);
    return String.fromCharCode.apply(null, bytes);
  }

  function ascii85(s) {
    s = s.replace(/\s+/g, '');
    if (s.slice(0, 2) === '<~') s = s.slice(2);
    var e = s.indexOf('~>'); if (e >= 0) s = s.slice(0, e);
    var uit = [], g = [];
    function leeg(n) {
      var v = 0, k;
      for (k = 0; k < 5; k++) v = v * 85 + (k < g.length ? g[k] : 84);
      var b = [(v >>> 24) & 255, (v >>> 16) & 255, (v >>> 8) & 255, v & 255];
      for (k = 0; k < n; k++) uit.push(b[k]);
    }
    for (var i = 0; i < s.length; i++) {
      var c = s.charAt(i);
      if (c === 'z' && !g.length) { uit.push(0, 0, 0, 0); continue; }
      var x = s.charCodeAt(i) - 33;
      if (x < 0 || x > 84) continue;
      g.push(x);
      if (g.length === 5) { leeg(4); g = []; }
    }
    if (g.length > 1) leeg(g.length - 1);
    return new Uint8Array(uit);
  }

  function asciiHex(s) {
    s = s.replace(/[^0-9a-fA-F>]/g, ''); var e = s.indexOf('>'); if (e >= 0) s = s.slice(0, e);
    if (s.length % 2) s += '0';
    var u = new Uint8Array(s.length / 2);
    for (var i = 0; i < u.length; i++) u[i] = parseInt(s.substr(i * 2, 2), 16);
    return u;
  }

  function filtersVan(dict) {
    var m = /\/Filter\s*(\[[^\]]*\]|\/\w+)/.exec(dict);
    return m ? (m[1].match(/\/\w+/g) || []).map(function (x) { return x.slice(1); }) : [];
  }

  async function decodeerStream(dict, ruw) {
    var data = ruw, f = filtersVan(dict);
    for (var i = 0; i < f.length; i++) {
      var n = f[i];
      if (n === 'FlateDecode' || n === 'Fl') {
        if (/\/DecodeParms[^>]*\/Predictor\s*(1[0-9]|[2-9])/.test(dict)) return null;
        data = await inflate(data, 'deflate');
      } else if (n === 'ASCII85Decode' || n === 'A85') data = ascii85(latin1(data));
      else if (n === 'ASCIIHexDecode' || n === 'AHx') data = asciiHex(latin1(data));
      else return null;                       // LZW, beeldfilters, ...
    }
    return data;
  }

  // Splits een PDF in objecten { nr, dict, stream(ruwe bytes) }.
  function pdfObjecten(s, u8) {
    var obj = [], re = /(\d+)\s+(\d+)\s+obj\b/g, m, vorige = null;
    var starts = [];
    while ((m = re.exec(s))) starts.push({ nr: parseInt(m[1], 10), pos: m.index, body: m.index + m[0].length });
    for (var i = 0; i < starts.length; i++) {
      var eind = i + 1 < starts.length ? starts[i + 1].pos : s.length;
      var t = s.slice(starts[i].body, eind);
      var si = t.search(/stream\r?\n|stream\r(?!\n)/);
      var o = { nr: starts[i].nr, dict: t, stream: null };
      if (si >= 0) {
        var kop = /stream(\r\n|\n|\r)/.exec(t.slice(si));
        var van = starts[i].body + si + kop[0].length;
        var tot = s.indexOf('endstream', van);
        if (tot < 0) tot = eind;
        o.dict = t.slice(0, si);
        o.stream = u8.subarray(van, tot);
        if (tot > van && s.charAt(tot - 1) === '\n') o.stream = u8.subarray(van, tot - (s.charAt(tot - 2) === '\r' ? 2 : 1));
      }
      obj.push(o);
    }
    return obj;
  }

  function parseCmap(tekst) {
    var map = {}, m, re;
    var twee = 2;
    var cs = /begincodespacerange\s*<([0-9a-fA-F]+)>/.exec(tekst);
    if (cs) twee = cs[1].length / 2;
    function u16(h) {
      var s = '';
      for (var i = 0; i + 3 < h.length + 1; i += 4) s += String.fromCharCode(parseInt(h.substr(i, 4), 16));
      return s;
    }
    var blokken = tekst.match(/beginbfchar[\s\S]*?endbfchar/g) || [];
    blokken.forEach(function (b) {
      re = /<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/g;
      while ((m = re.exec(b))) map[parseInt(m[1], 16)] = u16(m[2]);
    });
    (tekst.match(/beginbfrange[\s\S]*?endbfrange/g) || []).forEach(function (b) {
      re = /<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(<[0-9a-fA-F]+>|\[[^\]]*\])/g;
      while ((m = re.exec(b))) {
        var a = parseInt(m[1], 16), z = Math.min(parseInt(m[2], 16), a + 65535);
        if (m[3].charAt(0) === '[') {
          var l = m[3].match(/<([0-9a-fA-F]+)>/g) || [];
          for (var k = 0; k < l.length && a + k <= z; k++) map[a + k] = u16(l[k].slice(1, -1));
        } else {
          var basis = m[3].slice(1, -1), lastCode = parseInt(basis.slice(-4), 16), pre = basis.slice(0, -4);
          for (var c = a; c <= z; c++) map[c] = u16(pre + ('0000' + (lastCode + c - a).toString(16)).slice(-4));
        }
      }
    });
    return { map: map, breedte: twee };
  }

  // Tokenizer voor content-streams: levert operatoren met hun operanden.
  function inhoudOperatoren(s, ga) {
    var i = 0, n = s.length, ops = [];
    function spaties() { for (;;) { while (i < n && /[\s\0]/.test(s.charAt(i))) i++; if (s.charAt(i) === '%') { while (i < n && s.charAt(i) !== '\n' && s.charAt(i) !== '\r') i++; } else return; } }
    function letterlijk() {
      var diep = 1, uit = '';
      i++;
      while (i < n && diep > 0) {
        var c = s.charAt(i++);
        if (c === '\\') {
          var d = s.charAt(i++);
          if (d === 'n') uit += '\n'; else if (d === 'r') uit += '\r'; else if (d === 't') uit += '\t';
          else if (d === 'b') uit += '\b'; else if (d === 'f') uit += '\f';
          else if (/[0-7]/.test(d)) {
            var o = d;
            while (o.length < 3 && /[0-7]/.test(s.charAt(i))) o += s.charAt(i++);
            uit += String.fromCharCode(parseInt(o, 8) & 255);
          } else if (d === '\r') { if (s.charAt(i) === '\n') i++; }
          else if (d === '\n') { /* regelvoortzetting */ }
          else uit += d;
        } else if (c === '(') { diep++; uit += c; }
        else if (c === ')') { diep--; if (diep > 0) uit += c; }
        else uit += c;
      }
      return { s: uit };
    }
    function token() {
      spaties();
      var c = s.charAt(i);
      if (c === '(') return letterlijk();
      if (c === '<' && s.charAt(i + 1) !== '<') { var e = s.indexOf('>', i); if (e < 0) e = n; var h = s.slice(i + 1, e).replace(/\s+/g, ''); i = e + 1; if (h.length % 2) h += '0'; var b = ''; for (var k = 0; k < h.length; k += 2) b += String.fromCharCode(parseInt(h.substr(k, 2), 16)); return { s: b, hex: true }; }
      if (c === '<' || c === '>') { i += 2; return { op: c + c }; }
      if (c === '[') { i++; var arr = []; for (;;) { spaties(); if (i >= n) break; if (s.charAt(i) === ']') { i++; break; } var t = token(); if (!t) break; arr.push(t); } return { arr: arr }; }
      if (c === '/') { var m = /^\/[^\s\/\[\]()<>%]*/.exec(s.slice(i, i + 200)); i += m[0].length; return { naam: m[0].slice(1) }; }
      var m2 = /^[^\s\/\[\]()<>%]+/.exec(s.slice(i, i + 200));
      if (!m2) { i++; return {}; }
      i += m2[0].length;
      if (/^[-+]?(\d+\.?\d*|\.\d+)$/.test(m2[0])) return { num: parseFloat(m2[0]) };
      return { op: m2[0] };
    }
    var stapel = [], teller = 0;
    while (i < n && teller++ < 2000000) {
      spaties();
      if (i >= n) break;
      var t = token();
      if (t.op === 'BI') { var ei = s.indexOf('EI', i); i = ei < 0 ? n : ei + 2; stapel = []; continue; }
      if (t.op !== undefined) { ga(t.op, stapel); stapel = []; }
      else stapel.push(t);
    }
  }

  function pdfTekstUitInhoud(inh, cmapVoorFont) {
    var uit = '', cmap = null, lastY = null;
    function decode(t) {
      if (!t.hex && !cmap) return winAnsi(bytesVan(t.s));
      if (cmap) {
        var r = '', br = cmap.breedte === 1 ? 1 : 2;
        for (var k = 0; k + br <= t.s.length; k += br) {
          var code = br === 1 ? t.s.charCodeAt(k) : (t.s.charCodeAt(k) << 8) | t.s.charCodeAt(k + 1);
          if (cmap.map[code] !== undefined) r += cmap.map[code];
          else if (br === 1) r += winAnsi(bytesVan(t.s.charAt(k)));
        }
        return r;
      }
      // Hex zonder cmap: UTF-16BE als er veel nulbytes zijn, anders één byte per teken.
      var nul = (t.s.match(/\0/g) || []).length;
      if (t.s.length % 2 === 0 && nul >= t.s.length / 3) { var u = ''; for (var q = 0; q < t.s.length; q += 2) u += String.fromCharCode((t.s.charCodeAt(q) << 8) | t.s.charCodeAt(q + 1)); return u; }
      return winAnsi(bytesVan(t.s));
    }
    function regel() { if (uit && uit.charAt(uit.length - 1) !== '\n') uit += '\n'; }
    inhoudOperatoren(inh, function (op, a) {
      if (op === 'Tf') { var f = a[0]; if (f && f.naam !== undefined) cmap = cmapVoorFont(f.naam) || null; }
      else if (op === 'Tj') { if (a[0] && a[0].s !== undefined) uit += decode(a[0]); }
      else if (op === "'" || op === '"') { regel(); var l = a[a.length - 1]; if (l && l.s !== undefined) uit += decode(l); }
      else if (op === 'TJ') {
        (a[0] && a[0].arr || []).forEach(function (x) {
          if (x.s !== undefined) uit += decode(x);
          else if (x.num !== undefined && x.num < -250) uit += ' ';
        });
      }
      else if (op === 'Td' || op === 'TD') { if (a.length >= 2 && a[1].num !== undefined && a[1].num !== 0) regel(); else if (a.length >= 2 && a[0].num > 0) uit += ' '; }
      else if (op === 'T*') regel();
      else if (op === 'Tm') { var y = a[5] && a[5].num; if (lastY !== null && y !== lastY) regel(); lastY = y; }
      else if (op === 'ET') regel();
    });
    return uit;
  }

  async function leesPdf(u8) {
    var s = latin1(u8);
    if (s.indexOf('%PDF-') < 0 && s.slice(0, 1024).indexOf('%PDF') < 0) throw fout(M_KAPOT);
    if (/\/Encrypt\s+\d+\s+\d+\s+R|\/Encrypt\s*<</.test(s)) throw fout(M_WACHTWOORD);
    var objecten = pdfObjecten(s, u8), waarschuwingen = [];
    var perNr = {}, inhoud = [], cmaps = {}, objTekst = {};
    var onleesbaar = 0;
    for (var i = 0; i < objecten.length; i++) {
      var o = objecten[i];
      perNr[o.nr] = o;
      if (!o.stream) continue;
      var d = o.dict;
      if (/\/Subtype\s*\/(Image|Form)\b/.test(d) && /\/Subtype\s*\/Image/.test(d)) continue;
      if (/\/Type\s*\/(XRef|Metadata)\b/.test(d) || /\/Length1\b|\/FontFile/.test(d)) continue;
      var data;
      try { data = await decodeerStream(d, o.stream); } catch (e) { if (e && e.documentFout && e.message === M_GROOT) throw e; data = null; }
      if (!data) { onleesbaar++; continue; }
      var t = latin1(data);
      if (/\/Type\s*\/ObjStm/.test(d)) { objTekst[o.nr] = t; continue; }
      if (/begin(bfchar|bfrange)/.test(t) && /begincmap/.test(t)) { cmaps[o.nr] = parseCmap(t); continue; }
      o.data = t;
      if (/\/Type\s*\/(Font|Page|Pages|Catalog)\b/.test(d)) continue;
      inhoud.push(o);
    }
    // Lettertypen: naam (/F1) -> ToUnicode-cmap, gezocht in gewone objecten en objectstromen.
    var alleDicts = objecten.filter(function (o) { return !o.stream; }).map(function (o) { return o.dict; });
    Object.keys(objTekst).forEach(function (k) { alleDicts.push(objTekst[k]); });
    var fontNr = {};
    alleDicts.forEach(function (t) {
      var re = /\/Font\s*<<([^>]*)>>/g, m;
      while ((m = re.exec(t))) {
        var re2 = /\/([^\s\/\[\]()<>]+)\s+(\d+)\s+\d+\s+R/g, m2;
        while ((m2 = re2.exec(m[1]))) if (!(m2[1] in fontNr)) fontNr[m2[1]] = parseInt(m2[2], 10);
      }
    });
    var toUni = {};
    alleDicts.forEach(function (t) {
      var re = /(\d+)\s+0\s+obj([\s\S]*?)(?=\d+\s+0\s+obj|$)/g, m;
      while ((m = re.exec(t))) { var u = /\/ToUnicode\s+(\d+)\s+\d+\s+R/.exec(m[2]); if (u) toUni[m[1]] = parseInt(u[1], 10); }
    });
    objecten.forEach(function (o) { if (!o.stream) { var u = /\/ToUnicode\s+(\d+)\s+\d+\s+R/.exec(o.dict); if (u) toUni[o.nr] = parseInt(u[1], 10); } });
    function cmapVoorFont(naam) { var nr = fontNr[naam]; var c = nr !== undefined && toUni[nr] !== undefined ? cmaps[toUni[nr]] : null; return c; }
    var tekst = '';
    inhoud.forEach(function (o) {
      if (!/\b(BT|Tj|TJ)\b/.test(o.data)) return;
      tekst += pdfTekstUitInhoud(o.data, cmapVoorFont) + '\n\n';
    });
    if (onleesbaar) waarschuwingen.push('Een deel van het bestand kon niet worden gelezen (' + onleesbaar + ' onderdelen). Controleer de tekst.');
    return { tekst: tekst, waarschuwingen: waarschuwingen };
  }

  // ---------- invoer: bestand of geplakte tekst ----------

  function naam(file) { return String((file && file.name) || ''); }
  function soortVan(file, u8) {
    var n = naam(file).toLowerCase();
    if (/\.docx$/.test(n)) return 'docx';
    if (/\.pdf$/.test(n)) return 'pdf';
    if (/\.doc$/.test(n)) throw fout(M_OUD_DOC);
    if (/\.(txt|md|text)$/.test(n)) return 'tekst';
    if (u8 && u8.length > 4) {
      if (u8[0] === 0x25 && u8[1] === 0x50 && u8[2] === 0x44 && u8[3] === 0x46) return 'pdf';
      if (u8[0] === 0x50 && u8[1] === 0x4B) return 'docx';
      if (u8[0] === 0xD0 && u8[1] === 0xCF) throw fout(M_OUD_DOC);
    }
    throw fout(M_TYPE);
  }

  // leesTekst(tekst) -> { soort:'tekst', tekst, waarschuwingen, afgekapt }
  function leesTekst(t) {
    var s = schoon(t), w = [], afgekapt = false;
    if (s.length > MAX_TEKST) { s = s.slice(0, MAX_TEKST); afgekapt = true; w.push('De tekst is lang; alleen de eerste ' + MAX_TEKST + ' tekens zijn gebruikt.'); }
    return { soort: 'tekst', bestandsnaam: null, tekst: s, tekens: s.length, waarschuwingen: w, afgekapt: afgekapt };
  }

  // leesDocument(file) -> Promise<{ soort, bestandsnaam, tekst, tekens, waarschuwingen, afgekapt }>
  // Gooit een Error met e.documentFout === true en een Nederlandse melding bij een onleesbaar bestand.
  async function leesDocument(file) {
    if (!file || typeof file.arrayBuffer !== 'function') throw fout(M_KAPOT);
    if (file.size > MAX_BESTAND) throw fout(M_GROOT);
    var u8 = new Uint8Array(await file.arrayBuffer());
    var soort = soortVan(file, u8), tekst, w = [];
    if (soort === 'docx') tekst = await leesDocx(u8);
    else if (soort === 'pdf') { var p = await leesPdf(u8); tekst = p.tekst; w = p.waarschuwingen; }
    else tekst = new TextDecoder('utf-8').decode(u8);
    var r = leesTekst(tekst);
    r.soort = soort; r.bestandsnaam = naam(file) || null;
    r.waarschuwingen = w.concat(r.waarschuwingen);
    if (r.tekst.replace(/\s/g, '').length < 20) throw fout(M_GEEN_TEKST);
    return r;
  }

  // ---------- van tekst naar voorstel (nog niet bevestigd) ----------

  function stukken(tekst) {
    var uit = [], rest = tekst;
    while (rest && uit.length < MAX_STUKKEN) {
      if (rest.length <= STUK) { uit.push(rest); break; }
      var k = rest.lastIndexOf('\n', STUK);
      if (k < STUK / 2) k = rest.lastIndexOf(' ', STUK);
      if (k < STUK / 2) k = STUK;
      uit.push(rest.slice(0, k)); rest = rest.slice(k).replace(/^\s+/, '');
    }
    return uit;
  }

  // naarVoorstel(tekst, tenderId, { taalmodel: true }) -> Promise<voorstel>
  // voorstel = { status:'voorstel', waarden:{veldId:waarde}, bron:'taalmodel'|'trefwoorden'|'gemengd', kolommen:[...], velden:[...], stukken }
  // Het voorstel beslist niets: de gebruiker bevestigt met bevestig(); daarna bepalen de vaste regels het niveau.
  async function naarVoorstel(tekst, tenderId, opties) {
    var TI = CS.tenderinvoer, V = CS.vertaler;
    if (!TI || !V) throw new Error('tenderinvoer.js en vertaler.js moeten eerst geladen zijn');
    var velden = TI.velden(tenderId);
    var delen = stukken(schoon(tekst).slice(0, MAX_TEKST));
    var gebruikTaalmodel = !opties || opties.taalmodel !== false;
    var waarden = {}, bronnen = {};
    for (var i = 0; i < delen.length; i++) {
      var r = gebruikTaalmodel ? await V.vertaal(delen[i], velden) : { waarden: V.trefwoorden(delen[i], velden), bron: 'trefwoorden' };
      bronnen[r.bron] = true;
      Object.keys(r.waarden).forEach(function (k) {
        var w = r.waarden[k];
        if (!(k in waarden)) waarden[k] = w;
        else if (w === true) waarden[k] = true;     // een ja in één stuk telt (voorzichtig)
      });
    }
    var b = Object.keys(bronnen);
    return {
      status: 'voorstel',
      waarden: waarden,
      bron: b.length > 1 ? 'gemengd' : (b[0] || 'trefwoorden'),
      velden: velden.filter(function (v) { return v.id in waarden; }).map(function (v) { return { id: v.id, label: v.label, type: v.type, waarde: waarden[v.id] }; }),
      kolommen: TI.naarKolommen(tenderId, waarden),
      stukken: delen.length
    };
  }

  // bevestig(voorstel, ids?) -> { waarden, kolommen }: alleen wat de gebruiker heeft goedgekeurd (standaard alles in het voorstel).
  function bevestig(voorstel, ids, tenderId) {
    var w = {};
    Object.keys(voorstel.waarden || {}).forEach(function (k) { if (!ids || ids.indexOf(k) >= 0) w[k] = voorstel.waarden[k]; });
    return { waarden: w, kolommen: tenderId !== undefined && CS.tenderinvoer ? CS.tenderinvoer.naarKolommen(tenderId, w) : null };
  }

  CS.documentinvoer = {
    leesDocument: leesDocument, leesTekst: leesTekst, naarVoorstel: naarVoorstel, bevestig: bevestig,
    _intern: { tekstUitWordXml: tekstUitWordXml, ascii85: ascii85, parseCmap: parseCmap, stukken: stukken }
  };
})(typeof window !== 'undefined' ? window : globalThis);
