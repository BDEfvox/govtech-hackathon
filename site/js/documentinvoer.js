(function (root) {
  const CS = root.CS = root.CS || {};

  // Leest Word (.docx), PDF en geplakte tekst in de browser, zonder netwerk en zonder bibliotheken.
  // Alleen de tekst wordt gelezen; het bestand wordt niet bewaard of verstuurd.
  // Een taalmodel (via CS.vertaler, alleen als dat beschikbaar is) mag alleen velden VOORSTELLEN;
  // de gebruiker bevestigt en de vaste regels (indeling.js) beslissen daarna. Zonder taalmodel: trefwoorden.
  // Dit bestand staat op zichzelf: ambtenaar.html laadt het zonder hulp.js en lezer.js.

  const MAX_BESTAND = 50 * 1024 * 1024;
  const MAX_UITGEPAKT = 32 * 1024 * 1024;
  const MAX_TEKST = 40000;          // tekens die naar het voorstel gaan
  const STUK = 3800;                // vertaler.js kapt af op 4000 tekens
  const MAX_STUKKEN = 8;

  const M_OUD_DOC = 'Dit is een oud Word-bestand (.doc). Sla het op als .docx of plak de tekst.';
  const M_WACHTWOORD = 'Dit bestand is met een wachtwoord beveiligd. Sla het zonder wachtwoord op of plak de tekst.';
  const M_KAPOT = 'Dit is geen geldig bestand, of het is beschadigd. Sla het opnieuw op of plak de tekst.';
  const M_GROOT = 'Dit bestand is te groot. Plak alleen het relevante deel van de tekst.';
  const M_TYPE = 'Dit bestandstype wordt niet ondersteund. Kies een .docx of .pdf, of plak de tekst.';
  const M_GEEN_TEKST = 'In dit bestand is geen leesbare tekst gevonden. Het is mogelijk een scan (beelden herkennen we niet) ' +
    'of gebruikt een lettertype dat we niet kunnen lezen. Plak de tekst in het tekstvak.';
  const M_STROOM = 'Uw browser kan dit bestand niet uitpakken. Plak de tekst in het tekstvak.';

  const fout = (tekst) => Object.assign(new Error(tekst), { documentFout: true });
  const begintMet = (bytes, ...kenmerk) => kenmerk.every((b, i) => bytes[i] === b);

  const schoon = (t) => String(t || '').replace(/\r\n?/g, '\n').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ')
    .replace(/[ \t ]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();

  // ---------- inflate (zip-onderdelen en PDF-streams) ----------

  async function inflate(u8, formaat) {
    if (typeof DecompressionStream === 'undefined') throw fout(M_STROOM);
    const ds = new DecompressionStream(formaat);
    const w = ds.writable.getWriter();
    const schrijf = w.write(u8).then(() => w.close()).catch(() => {});
    const r = ds.readable.getReader(), delen = [];
    let totaal = 0;
    try {
      for (;;) {
        const x = await r.read();
        if (x.done) break;
        totaal += x.value.length;
        if (totaal > MAX_UITGEPAKT) {
          try { await r.cancel(); } catch (e) { /* al gestopt */ }
          throw fout(M_GROOT);
        }
        delen.push(x.value);
      }
    } catch (e) {
      throw e?.documentFout ? e : fout(M_KAPOT);
    }
    await schrijf;
    const uit = new Uint8Array(totaal);
    let o = 0;
    delen.forEach((d) => { uit.set(d, o); o += d.length; });
    return uit;
  }

  // ---------- DOCX ----------

  const dv = (u8) => new DataView(u8.buffer, u8.byteOffset, u8.byteLength);

  function zipItems(u8) {
    const d = dv(u8), ondergrens = Math.max(0, u8.length - 22 - 65535);
    let p = u8.length - 22;
    while (p >= ondergrens && d.getUint32(p, true) !== 0x06054b50) p--;
    if (p < ondergrens) throw fout(M_KAPOT);
    const aantal = d.getUint16(p + 10, true), items = {}, dec = new TextDecoder('utf-8');
    for (let n = 0, o = d.getUint32(p + 16, true); n < aantal; n++) {
      if (o + 46 > u8.length || d.getUint32(o, true) !== 0x02014b50) throw fout(M_KAPOT);
      const [vlag, methode] = [8, 10].map((x) => d.getUint16(o + x, true));
      const [gcomp, gonc, lokaal] = [20, 24, 42].map((x) => d.getUint32(o + x, true));
      const [naamLengte, extra, commentaar] = [28, 30, 32].map((x) => d.getUint16(o + x, true));
      if ([gcomp, gonc, lokaal].includes(0xFFFFFFFF)) throw fout(M_GROOT);
      const onderdeel = dec.decode(u8.subarray(o + 46, o + 46 + naamLengte)).replace(/^\/+/, '');
      items[onderdeel] = { methode, gcomp, gonc, lokaal, versleuteld: (vlag & 1) === 1 };
      o += 46 + naamLengte + extra + commentaar;
    }
    return items;
  }

  async function zipLees(u8, items, onderdeel) {
    const e = items[onderdeel];
    if (!e) return null;
    if (e.versleuteld) throw fout(M_WACHTWOORD);
    if (e.gonc > MAX_UITGEPAKT) throw fout(M_GROOT);
    const d = dv(u8);
    if (e.lokaal + 30 > u8.length || d.getUint32(e.lokaal, true) !== 0x04034b50) throw fout(M_KAPOT);
    const start = e.lokaal + 30 + d.getUint16(e.lokaal + 26, true) + d.getUint16(e.lokaal + 28, true);
    if (start + e.gcomp > u8.length) throw fout(M_KAPOT);
    const data = u8.subarray(start, start + e.gcomp);
    if (e.methode === 0) return data;
    if (e.methode !== 8) throw fout(M_KAPOT);
    return inflate(data, 'deflate-raw');
  }

  const ENTITEITEN = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };

  const decodeerEntiteiten = (s) => s.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);/g, (m, e) => {
    if (ENTITEITEN[e]) return ENTITEITEN[e];
    const n = e[1] === 'x' ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10);
    try { return String.fromCodePoint(n); } catch (x) { return ''; }
  });

  function tekstUitWordXml(xml) {
    const re = /<w:t(?:\s[^>]*)?>([^<]*)<\/w:t>|<w:tab\s*\/>|<w:br\s*\/>|<w:cr\s*\/>|<\/w:p>|<\/w:tc>/g;
    return Array.from(xml.matchAll(re), ([teken, tekst]) => {
      if (tekst !== undefined) return decodeerEntiteiten(tekst);
      return teken.startsWith('<w:tab') || teken === '</w:tc>' ? '\t' : '\n';
    }).join('');
  }

  async function leesDocx(u8) {
    // Een wachtwoord-docx is een OLE-bestand, geen zip.
    if (u8.length > 8 && begintMet(u8, 0xD0, 0xCF, 0x11, 0xE0)) throw fout(M_WACHTWOORD);
    const items = zipItems(u8);
    if (items.EncryptedPackage) throw fout(M_WACHTWOORD);
    const hoofd = await zipLees(u8, items, 'word/document.xml');
    if (!hoofd) throw fout(M_KAPOT);
    const dec = new TextDecoder('utf-8');
    const tekst = tekstUitWordXml(dec.decode(hoofd));
    // Voetnoten en koptekst bevatten zelden eisen, maar wel eens een toelichting: alleen voetnoten meenemen.
    const voetnoten = await zipLees(u8, items, 'word/footnotes.xml');
    const extra = voetnoten && schoon(tekstUitWordXml(dec.decode(voetnoten)));
    return extra ? `${tekst}\n${extra}` : tekst;
  }

  // ---------- PDF (eenvoudige tekst-PDF's; geen OCR) ----------

  function latin1(u8) {
    let s = '';
    for (let i = 0; i < u8.length; i += 8192) s += String.fromCharCode(...u8.subarray(i, i + 8192));
    return s;
  }
  const bytesVan = (s) => Uint8Array.from({ length: s.length }, (_, i) => s.charCodeAt(i) & 255);

  let win = null;
  function winAnsi(bytes) {
    if (win === null) { try { win = new TextDecoder('windows-1252'); } catch (e) { win = false; } }
    return win ? win.decode(bytes) : String.fromCharCode(...bytes);
  }

  function ascii85(invoer) {
    let s = invoer.replace(/\s+/g, '');
    if (s.startsWith('<~')) s = s.slice(2);
    s = s.split('~>')[0];
    const uit = [];
    let groep = [];
    // Vijf tekens (grondtal 85) geven vier bytes; een onvolledige laatste groep geeft er minder.
    const leeg = (aantal) => {
      let v = 0;
      for (let k = 0; k < 5; k++) v = v * 85 + (k < groep.length ? groep[k] : 84);
      uit.push(...[24, 16, 8, 0].slice(0, aantal).map((schuif) => (v >>> schuif) & 255));
    };
    for (const c of s) {
      if (c === 'z' && !groep.length) { uit.push(0, 0, 0, 0); continue; }
      const x = c.charCodeAt(0) - 33;
      if (x < 0 || x > 84) continue;
      groep.push(x);
      if (groep.length === 5) { leeg(4); groep = []; }
    }
    if (groep.length > 1) leeg(groep.length - 1);
    return new Uint8Array(uit);
  }

  // Tekens uit een rij hexadecimale cijfers; een los laatste cijfer krijgt een 0 erachter.
  function uitHex(hex) {
    const paren = (hex.length % 2 ? `${hex}0` : hex).match(/../g) || [];
    return paren.map((p) => String.fromCharCode(parseInt(p, 16))).join('');
  }
  const asciiHex = (s) => bytesVan(uitHex(s.replace(/[^0-9a-fA-F>]/g, '').split('>')[0]));

  async function decodeerStream(dict, ruw) {
    const filter = /\/Filter\s*(\[[^\]]*\]|\/\w+)/.exec(dict);
    let data = ruw;
    for (const naam of filter?.[1].match(/\/\w+/g) || []) {
      if (naam === '/FlateDecode' || naam === '/Fl') {
        if (/\/DecodeParms[^>]*\/Predictor\s*(1[0-9]|[2-9])/.test(dict)) return null;
        data = await inflate(data, 'deflate');
      } else if (naam === '/ASCII85Decode' || naam === '/A85') data = ascii85(latin1(data));
      else if (naam === '/ASCIIHexDecode' || naam === '/AHx') data = asciiHex(latin1(data));
      else return null;                       // LZW, beeldfilters, ...
    }
    return data;
  }

  // Splits een PDF in objecten { nr, dict, stream(ruwe bytes) }.
  function pdfObjecten(s, u8) {
    const starts = Array.from(s.matchAll(/(\d+)\s+(\d+)\s+obj\b/g), (m) => ({ nr: Number(m[1]), pos: m.index, body: m.index + m[0].length }));
    return starts.map(({ nr, body }, i) => {
      const eind = i + 1 < starts.length ? starts[i + 1].pos : s.length;
      const t = s.slice(body, eind);
      const kop = /stream(\r\n|\n|\r)/.exec(t);
      if (!kop) return { nr, dict: t, stream: null };
      const van = body + kop.index + kop[0].length;
      let tot = s.indexOf('endstream', van);
      if (tot < 0) tot = eind;
      // De regelovergang vóór endstream hoort niet bij de gegevens.
      if (tot > van && s[tot - 1] === '\n') tot -= s[tot - 2] === '\r' ? 2 : 1;
      return { nr, dict: t.slice(0, kop.index), stream: u8.subarray(van, tot) };
    });
  }

  function parseCmap(tekst) {
    const map = {};
    const codes = /begincodespacerange\s*<([0-9a-fA-F]+)>/.exec(tekst);
    const u16 = (h) => (h.match(/.{3,4}/g) || []).map((x) => String.fromCharCode(parseInt(x, 16))).join('');
    for (const blok of tekst.match(/beginbfchar[\s\S]*?endbfchar/g) || []) {
      for (const [, van, naar] of blok.matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>/g)) map[parseInt(van, 16)] = u16(naar);
    }
    for (const blok of tekst.match(/beginbfrange[\s\S]*?endbfrange/g) || []) {
      for (const m of blok.matchAll(/<([0-9a-fA-F]+)>\s*<([0-9a-fA-F]+)>\s*(<[0-9a-fA-F]+>|\[[^\]]*\])/g)) {
        const a = parseInt(m[1], 16), z = Math.min(parseInt(m[2], 16), a + 65535);
        if (m[3][0] === '[') {
          const lijst = m[3].match(/<([0-9a-fA-F]+)>/g) || [];
          for (let k = 0; k < lijst.length && a + k <= z; k++) map[a + k] = u16(lijst[k].slice(1, -1));
        } else {
          const basis = m[3].slice(1, -1), eerste = parseInt(basis.slice(-4), 16), voor = basis.slice(0, -4);
          for (let c = a; c <= z; c++) map[c] = u16(voor + `0000${(eerste + c - a).toString(16)}`.slice(-4));
        }
      }
    }
    return { map, breedte: codes ? codes[1].length / 2 : 2 };
  }

  const ONTSNAPT = { n: '\n', r: '\r', t: '\t', b: '\b', f: '\f' };

  // Tokenizer voor content-streams: roept ga(operator, operanden) aan.
  function inhoudOperatoren(s, ga) {
    let i = 0;
    const n = s.length;

    function spaties() {
      for (;;) {
        while (i < n && /[\s\0]/.test(s[i])) i++;
        if (s[i] !== '%') return;
        while (i < n && s[i] !== '\n' && s[i] !== '\r') i++;
      }
    }

    // Letterlijke tekst tussen haakjes, met geneste haakjes en backslash-codes.
    function letterlijk() {
      let diep = 1, uit = '';
      i++;
      while (i < n && diep > 0) {
        const c = s.charAt(i++);
        if (c === '\\') {
          const d = s.charAt(i++);
          if (ONTSNAPT[d]) uit += ONTSNAPT[d];
          else if (/[0-7]/.test(d)) {
            let octaal = d;
            while (octaal.length < 3 && /[0-7]/.test(s.charAt(i))) octaal += s.charAt(i++);
            uit += String.fromCharCode(parseInt(octaal, 8) & 255);
          } else if (d === '\r') {
            if (s[i] === '\n') i++;
          } else if (d !== '\n') uit += d;    // backslash voor een regeleinde: regelvoortzetting
        } else {
          if (c === '(') diep++;
          else if (c === ')') diep--;
          if (diep > 0) uit += c;
        }
      }
      return { s: uit };
    }

    function hex() {
      let e = s.indexOf('>', i);
      if (e < 0) e = n;
      const h = s.slice(i + 1, e).replace(/\s+/g, '');
      i = e + 1;
      return { s: uitHex(h), hex: true };
    }

    function reeks() {
      const arr = [];
      i++;
      for (;;) {
        spaties();
        if (i >= n) break;
        if (s[i] === ']') { i++; break; }
        arr.push(token());
      }
      return { arr };
    }

    function token() {
      spaties();
      const c = s.charAt(i);
      if (c === '(') return letterlijk();
      if (c === '<' && s[i + 1] !== '<') return hex();
      if (c === '<' || c === '>') { i += 2; return { op: c + c }; }
      if (c === '[') return reeks();
      const woord = (c === '/' ? /^\/[^\s\/\[\]()<>%]*/ : /^[^\s\/\[\]()<>%]+/).exec(s.slice(i, i + 200))?.[0];
      if (!woord) { i++; return {}; }
      i += woord.length;
      if (c === '/') return { naam: woord.slice(1) };
      return /^[-+]?(\d+\.?\d*|\.\d+)$/.test(woord) ? { num: parseFloat(woord) } : { op: woord };
    }

    let stapel = [], teller = 0;
    while (i < n && teller++ < 2000000) {
      spaties();
      if (i >= n) break;
      const t = token();
      if (t.op === 'BI') {                   // ingebed beeld overslaan
        const ei = s.indexOf('EI', i);
        i = ei < 0 ? n : ei + 2;
        stapel = [];
      } else if (t.op !== undefined) {
        ga(t.op, stapel);
        stapel = [];
      } else stapel.push(t);
    }
  }

  const paar = (s, k) => (s.charCodeAt(k) << 8) | s.charCodeAt(k + 1);

  function pdfTekstUitInhoud(inhoud, cmapVoorFont) {
    let uit = '', cmap = null, vorigeY = null;
    function decode({ s, hex }) {
      if (cmap) {
        const breedte = cmap.breedte === 1 ? 1 : 2;
        let r = '';
        for (let k = 0; k + breedte <= s.length; k += breedte) {
          const code = breedte === 1 ? s.charCodeAt(k) : paar(s, k);
          if (cmap.map[code] !== undefined) r += cmap.map[code];
          else if (breedte === 1) r += winAnsi(bytesVan(s[k]));
        }
        return r;
      }
      // Hex zonder cmap: UTF-16BE als er veel nulbytes zijn, anders één byte per teken.
      const nullen = (s.match(/\0/g) || []).length;
      if (!hex || s.length % 2 !== 0 || nullen < s.length / 3) return winAnsi(bytesVan(s));
      return Array.from({ length: s.length / 2 }, (_, q) => String.fromCharCode(paar(s, q * 2))).join('');
    }
    const toon = (t) => { if (t?.s !== undefined) uit += decode(t); };
    const regel = () => { if (uit && !uit.endsWith('\n')) uit += '\n'; };

    inhoudOperatoren(inhoud, (op, a) => {
      if (op === 'Tf') {
        if (a[0]?.naam !== undefined) cmap = cmapVoorFont(a[0].naam) || null;
      } else if (op === 'Tj') toon(a[0]);
      else if (op === "'" || op === '"') { regel(); toon(a[a.length - 1]); }
      else if (op === 'TJ') {
        (a[0]?.arr || []).forEach((x) => {
          toon(x);
          if (x.num < -250) uit += ' ';      // grote verschuiving tussen letters = spatie
        });
      } else if ((op === 'Td' || op === 'TD') && a.length >= 2) {
        if (a[1].num !== undefined && a[1].num !== 0) regel();
        else if (a[0].num > 0) uit += ' ';
      } else if (op === 'T*' || op === 'ET') regel();
      else if (op === 'Tm') {
        const y = a[5]?.num;
        if (vorigeY !== null && y !== vorigeY) regel();
        vorigeY = y;
      }
    });
    return uit;
  }

  const TOUNICODE = /\/ToUnicode\s+(\d+)\s+\d+\s+R/;

  async function leesPdf(u8) {
    const s = latin1(u8);
    if (!s.includes('%PDF-') && !s.slice(0, 1024).includes('%PDF')) throw fout(M_KAPOT);
    if (/\/Encrypt\s+\d+\s+\d+\s+R|\/Encrypt\s*<</.test(s)) throw fout(M_WACHTWOORD);
    const objecten = pdfObjecten(s, u8);
    const inhoud = [], cmaps = {}, objStromen = {};
    let onleesbaar = 0;
    for (const { nr, dict, stream } of objecten) {
      if (!stream || /\/Subtype\s*\/Image\b/.test(dict)) continue;
      if (/\/Type\s*\/(XRef|Metadata)\b|\/Length1\b|\/FontFile/.test(dict)) continue;
      let data;
      try { data = await decodeerStream(dict, stream); } catch (e) { if (e?.documentFout && e.message === M_GROOT) throw e; }
      if (!data) { onleesbaar++; continue; }
      const t = latin1(data);
      if (/\/Type\s*\/ObjStm/.test(dict)) objStromen[nr] = t;
      else if (/begin(bfchar|bfrange)/.test(t) && /begincmap/.test(t)) cmaps[nr] = parseCmap(t);
      else if (!/\/Type\s*\/(Font|Page|Pages|Catalog)\b/.test(dict)) inhoud.push(t);
    }

    // Lettertypen: naam (/F1) -> ToUnicode-cmap, gezocht in gewone objecten en objectstromen.
    const gewoon = objecten.filter((o) => !o.stream);
    const fontNr = {}, toUnicode = {};
    for (const t of gewoon.map((o) => o.dict).concat(Object.values(objStromen))) {
      for (const [, fonts] of t.matchAll(/\/Font\s*<<([^>]*)>>/g)) {
        for (const [, font, nr] of fonts.matchAll(/\/([^\s\/\[\]()<>]+)\s+(\d+)\s+\d+\s+R/g)) {
          if (!(font in fontNr)) fontNr[font] = Number(nr);
        }
      }
      for (const [, nr, lichaam] of t.matchAll(/(\d+)\s+0\s+obj([\s\S]*?)(?=\d+\s+0\s+obj|$)/g)) {
        const u = TOUNICODE.exec(lichaam);
        if (u) toUnicode[nr] = Number(u[1]);
      }
    }
    gewoon.forEach(({ nr, dict }) => {
      const u = TOUNICODE.exec(dict);
      if (u) toUnicode[nr] = Number(u[1]);
    });
    const cmapVoorFont = (font) => cmaps[toUnicode[fontNr[font]]];

    const tekst = inhoud.filter((t) => /\b(BT|Tj|TJ)\b/.test(t)).map((t) => `${pdfTekstUitInhoud(t, cmapVoorFont)}\n\n`).join('');
    const waarschuwingen = onleesbaar
      ? [`Een deel van het bestand kon niet worden gelezen (${onleesbaar} onderdelen). Controleer de tekst.`] : [];
    return { tekst, waarschuwingen };
  }

  // ---------- invoer: bestand of geplakte tekst ----------

  function soortVan(naam, u8) {
    const extensie = /\.(docx|pdf|doc|txt|md|text)$/.exec(naam.toLowerCase())?.[1];
    if (extensie === 'docx' || extensie === 'pdf') return extensie;
    if (extensie === 'doc') throw fout(M_OUD_DOC);
    if (extensie) return 'tekst';
    // Zonder bekende extensie: kijk naar de eerste bytes.
    if (u8.length > 4) {
      if (begintMet(u8, 0x25, 0x50, 0x44, 0x46)) return 'pdf';
      if (begintMet(u8, 0x50, 0x4B)) return 'docx';
      if (begintMet(u8, 0xD0, 0xCF)) throw fout(M_OUD_DOC);
    }
    throw fout(M_TYPE);
  }

  // leesTekst(tekst) -> { soort:'tekst', tekst, waarschuwingen, afgekapt }
  function leesTekst(t) {
    const heel = schoon(t), afgekapt = heel.length > MAX_TEKST, tekst = heel.slice(0, MAX_TEKST);
    const waarschuwingen = afgekapt ? [`De tekst is lang; alleen de eerste ${MAX_TEKST} tekens zijn gebruikt.`] : [];
    return { soort: 'tekst', bestandsnaam: null, tekst, tekens: tekst.length, waarschuwingen, afgekapt };
  }

  // leesDocument(file) -> Promise<{ soort, bestandsnaam, tekst, tekens, waarschuwingen, afgekapt }>
  // Gooit een Error met e.documentFout === true en een Nederlandse melding bij een onleesbaar bestand.
  async function leesDocument(file) {
    if (!file || typeof file.arrayBuffer !== 'function') throw fout(M_KAPOT);
    if (file.size > MAX_BESTAND) throw fout(M_GROOT);
    const u8 = new Uint8Array(await file.arrayBuffer());
    const naam = String(file.name || '');
    const soort = soortVan(naam, u8);
    let ruw, waarschuwingen = [];
    if (soort === 'docx') ruw = await leesDocx(u8);
    else if (soort === 'pdf') ({ tekst: ruw, waarschuwingen } = await leesPdf(u8));
    else ruw = new TextDecoder('utf-8').decode(u8);
    const r = leesTekst(ruw);
    if (r.tekst.replace(/\s/g, '').length < 20) throw fout(M_GEEN_TEKST);
    return { ...r, soort, bestandsnaam: naam || null, waarschuwingen: waarschuwingen.concat(r.waarschuwingen) };
  }

  // ---------- van tekst naar voorstel (nog niet bevestigd) ----------

  // Knipt bij voorkeur op een regeleinde of spatie in de tweede helft van het stuk.
  function stukken(tekst) {
    const uit = [];
    let rest = tekst;
    while (rest && uit.length < MAX_STUKKEN) {
      if (rest.length <= STUK) { uit.push(rest); break; }
      let k = rest.lastIndexOf('\n', STUK);
      if (k < STUK / 2) k = rest.lastIndexOf(' ', STUK);
      if (k < STUK / 2) k = STUK;
      uit.push(rest.slice(0, k));
      rest = rest.slice(k).replace(/^\s+/, '');
    }
    return uit;
  }

  // naarVoorstel(tekst, tenderId, { taalmodel: true }) -> Promise<voorstel>
  // voorstel = { status:'voorstel', waarden:{veldId:waarde}, bron:'taalmodel'|'trefwoorden'|'gemengd', kolommen, velden, stukken }
  // Het voorstel beslist niets: de gebruiker bevestigt met bevestig(); daarna bepalen de vaste regels het niveau.
  async function naarVoorstel(tekst, tenderId, opties) {
    const { tenderinvoer, vertaler } = CS;
    if (!tenderinvoer || !vertaler) throw new Error('tenderinvoer.js en vertaler.js moeten eerst geladen zijn');
    const velden = tenderinvoer.velden(tenderId);
    const delen = stukken(schoon(tekst).slice(0, MAX_TEKST));
    const waarden = {}, bronnen = new Set();
    for (const deel of delen) {
      const r = opties?.taalmodel === false
        ? { waarden: vertaler.trefwoorden(deel, velden), bron: 'trefwoorden' }
        : await vertaler.vertaal(deel, velden);
      bronnen.add(r.bron);
      // De eerste waarde telt, behalve dat een ja in één stuk altijd telt (voorzichtig).
      Object.entries(r.waarden).forEach(([k, w]) => { if (!(k in waarden) || w === true) waarden[k] = w; });
    }
    return {
      status: 'voorstel',
      waarden,
      bron: bronnen.size > 1 ? 'gemengd' : ([...bronnen][0] || 'trefwoorden'),
      velden: velden.filter((v) => v.id in waarden).map(({ id, label, type }) => ({ id, label, type, waarde: waarden[id] })),
      kolommen: tenderinvoer.naarKolommen(tenderId, waarden),
      stukken: delen.length
    };
  }

  // bevestig(voorstel, ids?) -> { waarden, kolommen }: alleen wat de gebruiker heeft goedgekeurd (standaard alles in het voorstel).
  function bevestig(voorstel, ids, tenderId) {
    const waarden = Object.fromEntries(Object.entries(voorstel.waarden || {}).filter(([k]) => !ids || ids.includes(k)));
    const kolommen = tenderId !== undefined && CS.tenderinvoer ? CS.tenderinvoer.naarKolommen(tenderId, waarden) : null;
    return { waarden, kolommen };
  }

  CS.documentinvoer = { leesDocument, leesTekst, naarVoorstel, bevestig, _intern: { tekstUitWordXml, ascii85, parseCmap, stukken } };
})(typeof window !== 'undefined' ? window : globalThis);
