// Een echt Word-bestand (.docx, Office Open XML) zonder externe bibliotheek.
// De zip wordt hier zelf geschreven, zonder compressie (methode 0, "stored"). Geen DOM nodig; werkt ook in Node.
//   CS.docx.vanHtml(html)       -> blokken uit de rapport-HTML (koppen, alinea's, lijsten, tabellen)
//   CS.docx.maak(opties)        -> Uint8Array met het .docx-bestand
//        opties: { titel, organisatie, kleur: '#rrggbb' (standaard #154273), status: 'Concept' | 'Definitief' | '', demo: bool, blokken: [...] }
//   CS.docx.zip(bestanden)      -> Uint8Array; bestanden: [{ naam, tekst }] of [{ naam, bytes }]
//   blok: { soort: 'h1'|'h2'|'h3'|'p'|'li'|'tabel', runs: [{ t, b, i }] }  of  { soort: 'tabel', rijen: [[ { runs, kop } ]] }
(function (root) {
  var CS = root.CS = root.CS || {};
  var STANDAARD = '#154273';

  // ---------------------------------------------------------------- zip (stored)
  var CRC = null;
  function crcTabel() {
    CRC = [];
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1); CRC[n] = c >>> 0; }
  }
  function crc32(b) {
    if (!CRC) crcTabel();
    var c = 0xFFFFFFFF;
    for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function utf8(s) {
    if (typeof TextEncoder !== 'undefined') return new TextEncoder().encode(s);
    var u = unescape(encodeURIComponent(s)), b = new Uint8Array(u.length);
    for (var i = 0; i < u.length; i++) b[i] = u.charCodeAt(i);
    return b;
  }
  function u16(a, v) { a.push(v & 255, (v >>> 8) & 255); }
  function u32(a, v) { a.push(v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255); }
  function samenvoegen(delen) {
    var n = 0; delen.forEach(function (d) { n += d.length; });
    var uit = new Uint8Array(n), p = 0;
    delen.forEach(function (d) { uit.set(d, p); p += d.length; });
    return uit;
  }
  function zip(bestanden, nu) {
    var d = nu || new Date();
    var tijd = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1);
    var datum = (Math.max(0, d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    var delen = [], centraal = [], positie = 0;
    bestanden.forEach(function (f) {
      var naam = utf8(f.naam), data = f.bytes || utf8(f.tekst || ''), crc = crc32(data);
      var kop = [];
      u32(kop, 0x04034b50); u16(kop, 20); u16(kop, 0x0800); u16(kop, 0); u16(kop, tijd); u16(kop, datum);
      u32(kop, crc); u32(kop, data.length); u32(kop, data.length); u16(kop, naam.length); u16(kop, 0);
      var lokaal = samenvoegen([new Uint8Array(kop), naam, data]);
      var c = [];
      u32(c, 0x02014b50); u16(c, 20); u16(c, 20); u16(c, 0x0800); u16(c, 0); u16(c, tijd); u16(c, datum);
      u32(c, crc); u32(c, data.length); u32(c, data.length); u16(c, naam.length); u16(c, 0); u16(c, 0); u16(c, 0); u16(c, 0); u32(c, 0); u32(c, positie);
      centraal.push(samenvoegen([new Uint8Array(c), naam]));
      delen.push(lokaal); positie += lokaal.length;
    });
    var cd = samenvoegen(centraal), eind = [];
    u32(eind, 0x06054b50); u16(eind, 0); u16(eind, 0); u16(eind, bestanden.length); u16(eind, bestanden.length); u32(eind, cd.length); u32(eind, positie); u16(eind, 0);
    return samenvoegen(delen.concat([cd, new Uint8Array(eind)]));
  }

  // ---------------------------------------------------------------- XML
  function x(s) {
    return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F￾￿]/g, '')
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function kleurHex(k) {
    var m = /^#?([0-9a-f]{6})$/i.exec(String(k || '').trim());
    return (m ? m[1] : STANDAARD.slice(1)).toUpperCase();
  }
  var NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
  var KOP = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
  var NS_TEKENING = ' xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
  // Logo als afbeelding in de tekst (inline). hoogteCm bepaalt de grootte; breedte volgt de verhouding.
  function tekening(rid, logo, hoogteCm, id) {
    var cy = Math.round(hoogteCm * 360000), cx = Math.round(cy * logo.b / logo.h);
    return '<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="' + cx + '" cy="' + cy + '"/><wp:docPr id="' + id + '" name="Logo ' + id + '"/>' +
      '<a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="' + id + '" name="logo.png"/><pic:cNvPicPr/></pic:nvPicPr>' +
      '<pic:blipFill><a:blip r:embed="' + rid + '"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="' + cx + '" cy="' + cy + '"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>';
  }
  function pngBytes(png) {
    if (typeof png !== 'string') return png;
    var bin = typeof atob === 'function' ? atob(png) : Buffer.from(png, 'base64').toString('binary');
    var u = new Uint8Array(bin.length); for (var i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return u;
  }

  function runXml(r, extra) {
    // Nog in te vullen plekken [ ... ] in rood, zoals in de Haagse conceptovereenkomst.
    if (r.t && /\[[^\]]+\]/.test(r.t) && !r.rood) {
      return String(r.t).split(/(\[[^\]]*\])/).filter(Boolean).map(function (d) {
        var rood = /^\[/.test(d);
        return runXml({ t: d, b: r.b, i: r.i, rood: true }, rood ? String(extra || '').replace(/<w:color [^>]*\/>/g, '') + '<w:color w:val="FF0000"/>' : extra);
      }).join('');
    }
    var pr = (r.b ? '<w:b/>' : '') + (r.i ? '<w:i/>' : '') + (extra || '');
    return '<w:r>' + (pr ? '<w:rPr>' + pr + '</w:rPr>' : '') + '<w:t xml:space="preserve">' + x(r.t) + '</w:t></w:r>';
  }
  function alinea(stijl, runs, opt) {
    var ppr = (stijl ? '<w:pStyle w:val="' + stijl + '"/>' : '') + ((opt && opt.inspring) ? '<w:ind w:left="' + opt.inspring + '" w:hanging="283"/>' : '');
    return '<w:p>' + (ppr ? '<w:pPr>' + ppr + '</w:pPr>' : '') + (runs || []).map(function (r) { return runXml(r); }).join('') + '</w:p>';
  }
  function tabelXml(rijen, kleur, zonderRand) {
    var kolommen = 0; rijen.forEach(function (r) { kolommen = Math.max(kolommen, r.length); });
    kolommen = kolommen || 1;
    var breed = Math.floor(9000 / kolommen);
    return '<w:tbl><w:tblPr>' + (zonderRand ? '<w:tblBorders><w:top w:val="nil"/><w:left w:val="nil"/><w:bottom w:val="nil"/><w:right w:val="nil"/><w:insideH w:val="nil"/><w:insideV w:val="nil"/></w:tblBorders>' : '<w:tblStyle w:val="Tabelraster"/>') + '<w:tblW w:w="5000" w:type="pct"/></w:tblPr><w:tblGrid>' +
      new Array(kolommen + 1).join('<w:gridCol w:w="' + breed + '"/>') + '</w:tblGrid>' +
      rijen.map(function (r) {
        return '<w:tr>' + r.map(function (c) {
          var kop = c.kop;
          return '<w:tc><w:tcPr><w:tcW w:w="' + breed + '" w:type="dxa"/>' + (kop ? '<w:shd w:val="clear" w:color="auto" w:fill="F3F3F3"/>' : '') + '</w:tcPr>' +
            alinea('Tabeltekst', kop ? (c.runs || []).map(function (r) { return { t: r.t, b: true, i: r.i }; }) : c.runs) + '</w:tc>';
        }).join('') + '</w:tr>';
      }).join('') + '</w:tbl>' + alinea('', []);
  }

  function cm(v) { return Math.round(v * 567); }
  function documentXml(o, kleur) {
    var body = (o.blokken || []).map(function (b) {
      if (b.soort === 'tabel') return tabelXml(b.rijen || [], kleur, b.rand === false);
      if (b.soort === 'li') return alinea('Lijst', b.runs, { inspring: 567 });
      if (b.soort === 'lid') return '<w:p><w:pPr><w:keepLines/><w:tabs><w:tab w:val="left" w:pos="709"/></w:tabs><w:ind w:left="709" w:hanging="709"/></w:pPr>' + runXml({ t: b.nr }) + '<w:r><w:tab/></w:r>' + (b.runs || []).map(function (r) { return runXml(r); }).join('') + '</w:p>';
      if (b.soort === 'logo') return o.logo ? '<w:p><w:pPr><w:spacing w:before="' + (b.voor || 0) + '" w:after="240" w:line="240" w:lineRule="auto"/>' + (o.voorbladMidden ? '<w:jc w:val="center"/>' : '') + '</w:pPr>' + tekening('rId20', o.logo, b.hoogte || 2.2, 2) + '</w:p>' : '';
      if (b.soort === 'pagina') return '<w:p><w:r><w:br w:type="page"/></w:r></w:p>';
      if (b.soort === 'voorblad') return '<w:p><w:pPr><w:spacing w:before="' + (b.voor || 0) + '" w:after="120" w:line="240" w:lineRule="auto"/>' + (o.voorbladMidden ? '<w:jc w:val="center"/>' : '') + '</w:pPr>' + (b.runs || []).map(function (r) { return runXml(r, '<w:color w:val="' + (r.kleur ? kleurHex(r.kleur) : kleur) + '"/><w:sz w:val="' + (r.sz || 22) + '"/><w:szCs w:val="' + (r.sz || 22) + '"/>'); }).join('') + '</w:p>';
      // Artikelkop blijft bij zijn eerste lid (geen losse kop onderaan een pagina).
      if (b.houd) return '<w:p><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="240"/></w:pPr>' + (b.runs || []).map(function (r) { return runXml(r); }).join('') + '</w:p>';
      var stijl = { h1: 'Kop1', h2: 'Kop2', h3: 'Kop3', klein: 'Klein' }[b.soort] || '';
      return alinea(stijl, b.runs);
    }).join('');
    var sect = '<w:sectPr><w:headerReference w:type="default" r:id="rId10"/><w:footerReference w:type="default" r:id="rId11"/>' +
      '<w:pgSz w:w="11906" w:h="16838"/>' + (o.zet ? '<w:pgMar w:top="' + cm(o.zet.marge.boven) + '" w:right="' + cm(o.zet.marge.rechts) + '" w:bottom="' + cm(o.zet.marge.onder) + '" w:left="' + cm(o.zet.marge.links) + '" w:header="567" w:footer="400" w:gutter="0"/>'
      : '<w:pgMar w:top="1418" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/>') + '</w:sectPr>';
    return KOP + '<w:document ' + NS + NS_TEKENING + '><w:body>' + body + sect + '</w:body></w:document>';
  }
  function stijlenXml(kleur, o) {
    o = o || {}; var f = x(o.lettertype || 'Calibri'), fk = x(o.lettertypeKop || o.lettertype || 'Calibri'), rfk = '<w:rFonts w:ascii="' + fk + '" w:hAnsi="' + fk + '" w:cs="' + fk + '"/>', k2 = o.kleur2 ? kleurHex(o.kleur2) : kleur;
    // Zetspiegel (o.zet) = gemeten in echte aanbestedingsstukken: tekstmaat, vaste regelafstand, witruimte na alinea, koppen zwart en vet.
    var z = o.zet, sz = z ? Math.round(z.grootte * 2) : 22, na = z ? Math.round(z.na * 20) : 120, regel = z ? 'w:line="' + Math.round(z.regel * 20) + '" w:lineRule="exact"' : 'w:line="264" w:lineRule="auto"';
    function kop(nr, std) {
      if (!z) return std;
      return rfk + '<w:b/><w:sz w:val="' + (sz + (3 - nr) * 2) + '"/><w:szCs w:val="' + (sz + (3 - nr) * 2) + '"/>';
    }
    function kopPpr(std) { return z ? '<w:keepNext/><w:spacing w:before="' + Math.max(na, Math.round(z.regel * 20)) + '" w:after="' + na + '" w:line="240" w:lineRule="auto"/>' : std; }
    function par(id, naam, rpr, ppr, basis, volgende) {
      return '<w:style w:type="paragraph" w:styleId="' + id + '"><w:name w:val="' + naam + '"/>' + (basis ? '<w:basedOn w:val="' + basis + '"/>' : '') +
        (volgende ? '<w:next w:val="' + volgende + '"/>' : '') + '<w:qFormat/>' + (ppr ? '<w:pPr>' + ppr + '</w:pPr>' : '') + (rpr ? '<w:rPr>' + rpr + '</w:rPr>' : '') + '</w:style>';
    }
    return KOP + '<w:styles ' + NS + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="' + f + '" w:hAnsi="' + f + '" w:cs="' + f + '" w:eastAsia="' + f + '"/><w:sz w:val="' + sz + '"/><w:szCs w:val="' + sz + '"/><w:lang w:val="nl-NL"/></w:rPr></w:rPrDefault>' +
      '<w:pPrDefault><w:pPr><w:spacing w:after="' + na + '" ' + regel + '/>' + (o.watermerk ? '<w:jc w:val="both"/>' : '') + '</w:pPr></w:pPrDefault></w:docDefaults>' +
      '<w:style w:type="paragraph" w:default="1" w:styleId="Standaard"><w:name w:val="Normal"/><w:qFormat/></w:style>' +
      par('Kop1', 'heading 1', kop(1, rfk + '<w:b/><w:color w:val="' + kleur + '"/><w:sz w:val="40"/><w:szCs w:val="40"/>'), kopPpr('<w:keepNext/><w:spacing w:before="240" w:after="120"/>') + '<w:outlineLvl w:val="0"/>', 'Standaard', 'Standaard') +
      par('Kop2', 'heading 2', kop(2, rfk + '<w:b/><w:color w:val="' + k2 + '"/><w:sz w:val="28"/><w:szCs w:val="28"/>'), kopPpr('<w:keepNext/><w:pBdr><w:bottom w:val="single" w:sz="4" w:space="1" w:color="' + kleur + '"/></w:pBdr><w:spacing w:before="320" w:after="100"/>') + '<w:outlineLvl w:val="1"/>', 'Standaard', 'Standaard') +
      par('Kop3', 'heading 3', kop(3, rfk + '<w:b/><w:sz w:val="24"/><w:szCs w:val="24"/>'), kopPpr('<w:keepNext/><w:spacing w:before="200" w:after="60"/>') + '<w:outlineLvl w:val="2"/>', 'Standaard', 'Standaard') +
      par('Lijst', 'List Paragraph', '', z ? '' : '<w:spacing w:after="60"/>', 'Standaard') +
      par('Klein', 'Small', '<w:color w:val="555555"/><w:sz w:val="18"/><w:szCs w:val="18"/>', '', 'Standaard') +
      par('Tabeltekst', 'Table Text', z ? '' : '<w:sz w:val="20"/><w:szCs w:val="20"/>', z ? '<w:spacing w:after="0"/>' : '<w:spacing w:after="40"/>', 'Standaard') +
      par('Koptekst', 'header', '<w:sz w:val="20"/><w:szCs w:val="20"/>', '<w:tabs><w:tab w:val="right" w:pos="' + (z ? Math.round((21 - z.marge.links - z.marge.rechts) * 567) : 9638) + '"/></w:tabs><w:spacing w:after="0" w:line="240" w:lineRule="auto"/>', 'Standaard') +
      '<w:style w:type="table" w:styleId="Tabelraster"><w:name w:val="Table Grid"/><w:tblPr><w:tblBorders>' +
      ['top', 'left', 'bottom', 'right', 'insideH', 'insideV'].map(function (z) { return '<w:' + z + ' w:val="single" w:sz="4" w:space="0" w:color="999999"/>'; }).join('') +
      '</w:tblBorders><w:tblCellMar><w:left w:w="80" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>';
  }
  // Groot grijs CONCEPT schuin over elke pagina, zoals in de Haagse conceptovereenkomst (VML-watermerk in de kop).
  var WATERMERK = '<w:r><w:pict><v:shapetype id="_x0000_t136" coordsize="21600,21600" o:spt="136" adj="10800" path="m@7,l@8,m@5,21600l@6,21600e"><v:path textpathok="t" o:connecttype="custom"/><v:textpath on="t" fitshape="t"/></v:shapetype>' +
    '<v:shape id="ConceptWatermerk" o:spid="_x0000_s2049" type="#_x0000_t136" style="position:absolute;margin-left:0;margin-top:0;width:520pt;height:130pt;rotation:315;z-index:-251654144;mso-position-horizontal:center;mso-position-horizontal-relative:margin;mso-position-vertical:center;mso-position-vertical-relative:margin" fillcolor="#c8c8c8" stroked="f">' +
    '<v:fill opacity=".5"/><v:textpath style="font-family:&quot;Arial&quot;;font-size:1pt" string="CONCEPT"/></v:shape></w:pict></w:r>';
  function koptekstXml(o, kleur) {
    var rechts = [o.status, o.demo ? 'Demo' : ''].filter(Boolean).join(' · ');
    return KOP + '<w:hdr ' + NS + NS_TEKENING + ' xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"><w:p><w:pPr><w:pStyle w:val="Koptekst"/><w:pBdr><w:bottom w:val="single" w:sz="12" w:space="4" w:color="' + kleur + '"/></w:pBdr></w:pPr>' +
      (o.logoVak ? runXml({ t: ' ' + o.logoVak + ' ' }, '<w:color w:val="888888"/><w:sz w:val="16"/><w:szCs w:val="16"/><w:bdr w:val="single" w:sz="4" w:space="0" w:color="AAAAAA"/>') + '<w:r><w:t xml:space="preserve">  </w:t></w:r>' : '') +
      (o.watermerk ? '' : runXml({ t: o.kopLinks || o.organisatie || '', b: true }, '<w:color w:val="' + kleur + '"/><w:sz w:val="28"/><w:szCs w:val="28"/>')) +
      (rechts ? '<w:r><w:tab/></w:r>' + (/^concept$/i.test(o.status || '')
        // Groot CONCEPT bovenaan elke pagina (wens Octavian 10 dec).
        ? runXml({ t: 'CONCEPT', b: true }, '<w:color w:val="C00000"/><w:sz w:val="56"/><w:szCs w:val="56"/><w:spacing w:val="20"/>') + (o.demo ? runXml({ t: '  demo' }, '<w:color w:val="888888"/><w:sz w:val="16"/>') : '')
        : runXml({ t: rechts, b: true }, '<w:color w:val="' + kleur + '"/>')) : '') + (o.watermerk ? WATERMERK : '') + '</w:p>' + (o.kopRegel2 && !o.watermerk ? '<w:p><w:pPr><w:pStyle w:val="Koptekst"/></w:pPr>' + runXml({ t: o.kopRegel2 }, '<w:color w:val="555555"/><w:sz w:val="16"/><w:szCs w:val="16"/>') + '</w:p>' : '') + '</w:hdr>';
  }
  function voettekstXml(o) {
    var veld = function (code) { return '<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> ' + code + ' </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r><w:r><w:t>1</w:t></w:r><w:r><w:fldChar w:fldCharType="end"/></w:r>'; };
    return KOP + '<w:ftr ' + NS + '><w:p><w:pPr><w:pStyle w:val="Koptekst"/>' + (o.watermerk ? '<w:pBdr><w:top w:val="single" w:sz="4" w:space="1" w:color="000000"/></w:pBdr>' : '') + '</w:pPr>' + runXml({ t: o.titel || '' }, '<w:color w:val="555555"/><w:sz w:val="18"/>') +
      '<w:r><w:tab/></w:r>' + runXml({ t: 'Pagina ' }, '<w:sz w:val="18"/>') + veld('PAGE') + (o.watermerk ? runXml({ t: ' van ' }, '<w:sz w:val="18"/>') + veld('NUMPAGES') : '') + '</w:p>' +
      (o.voetregels || []).map(function (t) { return '<w:p><w:pPr><w:pStyle w:val="Koptekst"/></w:pPr>' + String(t).split('\t').map(function (d) { return runXml({ t: d }, '<w:color w:val="555555"/><w:sz w:val="16"/><w:szCs w:val="16"/>'); }).join('<w:r><w:tab/></w:r>') + '</w:p>'; }).join('') + '</w:ftr>';
  }

  function maak(o) {
    o = o || {};
    var kleur = kleurHex(o.kleur);
    var nu = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
    var W = 'application/vnd.openxmlformats-officedocument.wordprocessingml.';
    var R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
    var bestanden = [
      { naam: '[Content_Types].xml', tekst: KOP + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
        '<Override PartName="/word/document.xml" ContentType="' + W + 'document.main+xml"/><Override PartName="/word/styles.xml" ContentType="' + W + 'styles+xml"/>' +
        '<Override PartName="/word/header1.xml" ContentType="' + W + 'header+xml"/><Override PartName="/word/footer1.xml" ContentType="' + W + 'footer+xml"/>' +
        '<Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/><Override PartName="/docProps/app.xml" ContentType="application/vnd.openxmlformats-officedocument.extended-properties+xml"/></Types>' },
      { naam: '_rels/.rels', tekst: KOP + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/officeDocument" Target="word/document.xml"/>' +
        '<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/><Relationship Id="rId3" Type="' + R + '/extended-properties" Target="docProps/app.xml"/></Relationships>' },
      { naam: 'word/_rels/document.xml.rels', tekst: KOP + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/styles" Target="styles.xml"/>' +
        '<Relationship Id="rId10" Type="' + R + '/header" Target="header1.xml"/><Relationship Id="rId11" Type="' + R + '/footer" Target="footer1.xml"/>' +
        (o.logo ? '<Relationship Id="rId20" Type="' + R + '/image" Target="media/logo.png"/>' : '') + '</Relationships>' },
      { naam: 'word/document.xml', tekst: documentXml(o, kleur) },
      { naam: 'word/styles.xml', tekst: stijlenXml(kleur, o) },
      { naam: 'word/header1.xml', tekst: koptekstXml(o, kleur) },
      { naam: 'word/footer1.xml', tekst: voettekstXml(o) },
      { naam: 'docProps/core.xml', tekst: KOP + '<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">' +
        '<dc:title>' + x(o.titel || 'Rapport') + '</dc:title><dc:creator>' + x(o.organisatie || '') + '</dc:creator><dc:language>nl-NL</dc:language>' +
        '<dcterms:created xsi:type="dcterms:W3CDTF">' + nu + '</dcterms:created><dcterms:modified xsi:type="dcterms:W3CDTF">' + nu + '</dcterms:modified></cp:coreProperties>' },
      { naam: 'docProps/app.xml', tekst: KOP + '<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"><Application>Contracteisen voor uw tender</Application></Properties>' }
    ];
    if (o.logo) {
      bestanden.push({ naam: 'word/media/logo.png', bytes: pngBytes(o.logo.png) });
    }
    return zip(bestanden);
  }

  // ---------------------------------------------------------------- van rapport-HTML naar blokken
  function ontsnap(t) {
    return t.replace(/&nbsp;/g, ' ').replace(/&middot;/g, '·').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'").replace(/&#(\d+);/g, function (m, n) { return String.fromCharCode(Number(n)); }).replace(/&amp;/g, '&');
  }
  function vanHtml(html) {
    var blokken = [], huidig = null, tabel = null, rij = null, cel = null, lijsten = [], b = 0, i = 0;
    var token = /<(\/?)([a-z0-9]+)([^>]*)>|([^<]+)/gi, m;
    function runs() { return cel ? cel.runs : (huidig ? huidig.runs : null); }
    function open(soort) { sluit(); huidig = { soort: soort, runs: [] }; }
    function sluit() {
      if (huidig && !cel) {
        var r = huidig.runs;
        while (r.length && /^\s*$/.test(r[0].t)) r.shift();
        while (r.length && /^\s*$/.test(r[r.length - 1].t)) r.pop();
        if (r.length) { r[0].t = r[0].t.replace(/^\s+/, ''); r[r.length - 1].t = r[r.length - 1].t.replace(/\s+$/, ''); blokken.push(huidig); }
      }
      if (!cel) huidig = null;
    }
    function tekst(t) {
      t = ontsnap(t.replace(/\s+/g, ' '));
      if (!t) return;
      var r = runs(); if (!r) { open('p'); r = huidig.runs; }
      r.push({ t: t, b: b > 0, i: i > 0 });
    }
    while ((m = token.exec(html))) {
      if (m[4] != null) { if (/[^\s]/.test(m[4]) || runs()) tekst(m[4]); continue; }
      var dicht = !!m[1], tag = m[2].toLowerCase();
      if (tag === 'br') { var rr = runs(); if (rr) rr.push({ t: ' ', b: false, i: false }); continue; }
      if (tag === 'strong' || tag === 'b') { b += dicht ? -1 : 1; continue; }
      if (tag === 'em' || tag === 'i') { i += dicht ? -1 : 1; continue; }
      if (tag === 'h1' || tag === 'h2' || tag === 'h3') { if (dicht) sluit(); else open(tag); continue; }
      if (tag === 'summary') { if (dicht) sluit(); else { open('p'); b++; } if (dicht) b--; continue; }
      if (tag === 'ul' || tag === 'ol') { if (dicht) { lijsten.pop(); sluit(); } else { sluit(); lijsten.push({ o: tag === 'ol', n: 0 }); } continue; }
      if (tag === 'li') {
        if (dicht) { sluit(); continue; }
        var l = lijsten[lijsten.length - 1] || { o: false, n: 0 }; l.n++;
        open('li'); huidig.runs.push({ t: l.o ? l.n + '. ' : '• ', b: false, i: false }); continue;
      }
      if (tag === 'table') {
        if (dicht) {
          sluit();
          // Leden van een artikel (table.r-leden) worden genummerde alinea's met hangende inspringing, zoals in een echte overeenkomst; geen raster.
          if (tabel && tabel.leden) tabel.forEach(function (r) { var nr = r[0] ? r[0].runs.map(function (x) { return x.t; }).join('').trim() : ''; blokken.push({ soort: 'lid', nr: nr, runs: r[1] ? r[1].runs : [] }); });
          else if (tabel) blokken.push({ soort: 'tabel', rijen: tabel });
          tabel = null;
        } else { sluit(); tabel = []; tabel.leden = /class="[^"]*r-leden/.test(m[3]); }
        continue;
      }
      if (tag === 'tr') { if (dicht) { if (rij && tabel) tabel.push(rij); rij = null; } else rij = []; continue; }
      if (tag === 'td' || tag === 'th') {
        if (dicht) { if (cel && rij) { rij.push({ runs: cel.runs, kop: cel.kop }); } cel = null; }
        else cel = { runs: [], kop: tag === 'th' };
        continue;
      }
      if (/^(p|div|section|header|footer|article|caption|details|dt|dd)$/.test(tag)) {
        if (dicht) { if (!cel) sluit(); } else if (!cel) { var kl = /class="[^"]*(r-klein|e-zacht)/.test(m[3]) ? 'klein' : 'p'; open(kl); if (/class="[^"]*r-artkop/.test(m[3])) huidig.houd = true; }
        continue;
      }
    }
    sluit();
    return blokken.filter(function (x) { return x.soort === 'tabel' ? x.rijen.length : true; });
  }

  CS.docx = { maak: maak, zip: zip, crc32: crc32, vanHtml: vanHtml, STANDAARD: STANDAARD, kleurHex: kleurHex };
})(typeof globalThis !== 'undefined' ? globalThis : this);
