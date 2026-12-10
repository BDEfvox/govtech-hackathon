(function (root) {
  var CS = root.CS = root.CS || {};

  var DISCLAIMER_STANDAARD = 'Concept, opgesteld met behulp van AI. Nog niet getoetst door een jurist. Geen juridisch advies.';
  var MAATREGELEN_STANDAARD = { seal4: 113, seal3: 72, seal2: 28, seal1: 0, seal0: 0 };
  var NAMEN_STANDAARD = {
    seal4: 'Volledige digitale soevereiniteit', seal3: 'Digitale weerbaarheid', seal2: 'Datasoevereiniteit',
    seal1: 'Juridische soevereiniteit', seal0: 'Geen soevereiniteit', uitzoeken: 'Eerst uitzoeken'
  };
  var MAANDEN = ['januari', 'februari', 'maart', 'april', 'mei', 'juni', 'juli', 'augustus', 'september', 'oktober', 'november', 'december'];
  var KRITIKALITEIT = [['ondersteunend', 'Ondersteunend'], ['kern', 'Kern'], ['kritiek', 'Kritiek']];

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function lijst(x) {
    if (Array.isArray(x)) return x.filter(function (s) { return typeof s === 'string' && s !== ''; });
    return (typeof x === 'string' && x) ? [x] : [];
  }

  function teksten() { return CS.sjabloonTeksten || {}; }
  function regels() { return CS.regels || {}; }

  function datumNl(d) {
    d = d || new Date();
    return d.getDate() + ' ' + MAANDEN[d.getMonth()] + ' ' + d.getFullYear();
  }

  function slug(s) {
    var r = String(s == null ? '' : s).toLowerCase();
    if (r.normalize) r = r.normalize('NFD');
    r = r.replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40).replace(/-+$/g, '');
    return r || 'uitbesteding';
  }

  function niveauObj(id) {
    var lijstN = regels().niveaus || [];
    for (var i = 0; i < lijstN.length; i++) if (lijstN[i].id === id) return lijstN[i];
    return null;
  }
  function niveauLabel(id) {
    var n = niveauObj(id);
    if (n && n.label) return n.label;
    if (id === 'uitzoeken') return 'Eerst uitzoeken';
    return String(id || '').replace(/^seal(\d)$/, 'SEAL-$1').toUpperCase();
  }
  function niveauNaam(id) {
    var n = niveauObj(id);
    return (n && n.naam) || NAMEN_STANDAARD[id] || '';
  }
  function maatregelenAantal(compartiment) {
    var id = compartiment.niveau;
    var info = compartiment.info || niveauObj(id) || {};
    if (typeof info.maatregelen === 'number') return info.maatregelen;
    return MAATREGELEN_STANDAARD[id] != null ? MAATREGELEN_STANDAARD[id] : 0;
  }
  function soortObj(id) {
    var l = regels().gegevenssoorten || [];
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
    return null;
  }
  function soortLabel(id) { var s = soortObj(id); return (s && s.label) || id || 'Onbekend'; }
  function vLabel(v) {
    var l = regels().vNiveaus || [];
    for (var i = 0; i < l.length; i++) if (l[i].id === v) return l[i].label;
    return { openbaar: 'Openbaar', vertrouwelijk: 'Vertrouwelijk', geheim: 'Geheim', onbekend: 'Weet ik niet' }[v] || (v || 'Weet ik niet');
  }
  function score(x) { return (x == null || x === '') ? 'Weet ik niet' : String(x); }

  function bivVan(state, soort) {
    var g = (state && state.groepen && state.groepen[soort]) || null;
    return g || { b: null, i: null, v: 'onbekend' };
  }

  function letter(n) {
    var s = '';
    n = n + 1;
    while (n > 0) { var m = (n - 1) % 26; s = String.fromCharCode(65 + m) + s; n = Math.floor((n - 1) / 26); }
    return s;
  }

  // ---------- bouwstenen (ctx.word: true voor Word-document, false voor schermvoorbeeld) ----------

  function vul(raw, ctx) {
    return String(raw == null ? '' : raw).replace(/\{\{\s*([A-Za-z0-9_]+)\s*\}\}/g, function (m, k) {
      var v = ctx.vars[k];
      if (v == null || v === '') return '[INVULLEN: ' + k + ']';
      return String(v);
    });
  }
  function markeer(html, ctx) {
    return html.replace(/\[INVULLEN:[^\]]*\]/g, function (m) {
      return ctx.word ? '<mark style="background:yellow;mso-highlight:yellow">' + m + '</mark>' : '<mark>' + m + '</mark>';
    });
  }
  function t(raw, ctx) { return markeer(esc(vul(raw, ctx)), ctx); }
  function p(raw, ctx) { return '<p>' + t(raw, ctx) + '</p>'; }
  function ps(arr, ctx) { return lijst(arr).map(function (s) { return p(s, ctx); }).join('\n'); }

  function tabel(kop, rijen, ctx, kopHtml) {
    var attr = ctx.word ? ' border="1" cellspacing="0" cellpadding="4" style="border-collapse:collapse;width:100%;border:1px solid #000"' : '';
    var th = ctx.word ? ' style="border:1px solid #000;background:#e6e6e6;text-align:left;vertical-align:top"' : '';
    var td = ctx.word ? ' style="border:1px solid #000;vertical-align:top"' : '';
    var h = '<tr>' + kop.map(function (k) { return '<th' + th + '>' + (kopHtml ? k : esc(k)) + '</th>'; }).join('') + '</tr>';
    var b = rijen.map(function (r) { return '<tr>' + r.map(function (c) { return '<td' + td + '>' + c + '</td>'; }).join('') + '</tr>'; }).join('\n');
    return '<table' + attr + '>\n' + h + '\n' + b + '\n</table>';
  }

  function kader(titel, inhoudHtml, ctx) {
    if (ctx.word) {
      return '<table border="1" cellspacing="0" cellpadding="6" style="border-collapse:collapse;width:100%;border:1px solid #154273;background:#eef3f8"><tr><td style="border:1px solid #154273">' +
        '<p><strong>' + esc(titel) + '</strong></p>' + inhoudHtml + '</td></tr></table>\n<p>&nbsp;</p>';
    }
    return '<blockquote><p><strong>' + esc(titel) + '</strong></p>' + inhoudHtml + '</blockquote>';
  }
  function toelichting(raw, ctx) {
    if (!raw) return '';
    return kader('Toelichting voor de inkoper (verwijder dit vóór gebruik)', ps(Array.isArray(raw) ? raw : [raw], ctx), ctx);
  }
  function bron(raw, ctx) {
    if (!raw) return '';
    var inner = '<small>Bron: ' + t(raw, ctx) + '</small>';
    return '<p>' + (ctx.word ? '<span style="font-size:8pt;color:#555">' + inner + '</span>' : inner) + '</p>';
  }

  function stempel(ctx) {
    var d = (teksten().disclaimer) || DISCLAIMER_STANDAARD;
    var inner = '<strong>CONCEPT.</strong> ' + esc(d);
    if (ctx.word) {
      return '<p class="conceptstempel" style="border:2px solid #d52b1e;padding:6pt;color:#d52b1e;font-weight:bold">' + inner + '</p>';
    }
    return '<p class="conceptstempel">' + inner + '</p>';
  }
  function voet() {
    return '<hr/>\n<p><small>Geen juridisch advies. ' + esc((teksten().disclaimer) || DISCLAIMER_STANDAARD) + '</small></p>';
  }

  function omhul(titel, body) {
    var css = [
      '@page { size: A4; margin: 2.5cm 2cm 2.5cm 2cm; }',
      'body { font-family: Verdana, Arial, sans-serif; font-size: 10.5pt; line-height: 1.35; }',
      'h1 { font-size: 18pt; color: #154273; }',
      'h2 { font-size: 14pt; color: #154273; margin-top: 18pt; }',
      'h3 { font-size: 11.5pt; color: #154273; margin-top: 12pt; }',
      'table { border-collapse: collapse; }',
      'th, td { border: 1px solid #000; padding: 3pt 5pt; vertical-align: top; }',
      'th { background: #e6e6e6; text-align: left; }',
      'mark { background: yellow; }',
      '.conceptstempel { border: 2px solid #d52b1e; padding: 6pt; color: #d52b1e; }'
    ].join('\n');
    return '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40">\n<head>\n' +
      '<meta charset="utf-8">\n<meta http-equiv="Content-Type" content="text/html; charset=utf-8">\n<title>' + esc(titel) + '</title>\n' +
      '<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom></w:WordDocument></xml><![endif]-->\n' +
      '<style>\n' + css + '\n</style>\n</head>\n<body>\n' + body + '\n</body>\n</html>';
  }

  function basisVars(state, compartiment) {
    var a = (state && state.aankoop) || {};
    var kol = (compartiment && compartiment.kolommen) || [];
    var namen = kol.map(function (k) { return k && k.kolom && k.kolom.naam; }).filter(Boolean);
    var gegevens = namen.length > 1 ? namen.slice(0, -1).join(', ') + ' en ' + namen[namen.length - 1] : (namen[0] || '');
    var niv = compartiment ? compartiment.niveau : '';
    return {
      opdrachtgever: a.organisatie || '',
      aankoop: a.naam || '',
      niveau: niv ? niveauLabel(niv) : '',
      niveaunaam: niv ? niveauNaam(niv) : '',
      gegevens: gegevens,
      aantalMaatregelen: compartiment ? String(maatregelenAantal(compartiment)) : '',
      datum: datumNl()
    };
  }

  function kenmerken(state, compartiment, ctx) {
    var a = (state && state.aankoop) || {};
    var r = regels();
    var rijen = [
      ['Opdrachtgever', t('{{opdrachtgever}}', ctx)],
      ['Uitbesteding', t('{{aankoop}}', ctx)],
      ['Niveau', esc(niveauLabel(compartiment.niveau) + (niveauNaam(compartiment.niveau) ? ' (' + niveauNaam(compartiment.niveau) + ')' : ''))],
      ['Aantal gegevens in dit contract', esc(String((compartiment.kolommen || []).length))],
      ['Datum', esc(ctx.vars.datum)],
      ['Regelversie', esc((r.versie || 'onbekend') + ', status: ' + (r.status || 'onbekend') + (r.statusTekst ? '. ' + r.statusTekst : ''))]
    ];
    if (a.kritikaliteit) rijen.splice(3, 0, ['Kritikaliteit van het proces', esc(a.kritikaliteit)]);
    return tabel(['Kenmerk', 'Waarde'], rijen, ctx);
  }

  function selecteer(items, compartiment) {
    var soorten = compartiment.soorten || [];
    return (Array.isArray(items) ? items : []).filter(function (x) {
      if (!x || !Array.isArray(x.niveaus) || x.niveaus.indexOf(compartiment.niveau) < 0) return false;
      var als = x.alsSoort;
      if (!als || (Array.isArray(als) && !als.length)) return true;
      als = Array.isArray(als) ? als : [als];
      return als.some(function (s) { return soorten.indexOf(s) >= 0; });
    });
  }

  function gegevensBijlage(state, compartiment, ctx) {
    var rijen = (compartiment.kolommen || []).map(function (k) {
      var kol = k.kolom || {};
      var biv = bivVan(state, kol.soort);
      return [esc(kol.naam), esc(soortLabel(kol.soort)), esc(score(biv.b)), esc(score(biv.i)), esc(vLabel(biv.v)), esc(kol.blad || 'Zelf gekozen')];
    });
    if (!rijen.length) rijen = [['(geen gegevens)', '', '', '', '', '']];
    return tabel(['Naam', 'Soort gegevens', 'B', 'I', 'V', 'Bron'], rijen, ctx);
  }

  function verantwoordingBijlage(state, compartiment, ctx) {
    var rijen = (compartiment.kolommen || []).map(function (k) { return verantwoordingRij(state, compartiment, k); });
    if (!rijen.length) rijen = [['(geen gegevens)', '', '', '', '']];
    return tabel(['Gegeven', 'Voorgesteld niveau', 'Gekozen niveau', 'Redenen', 'Handmatige wijziging'], rijen.map(function (r) { return r.map(function (c, i) { return i === 0 ? esc(c) : c; }); }), ctx);
  }

  function redenenHtml(k) {
    var red = lijst(k.redenen);
    if (!red.length) return esc('Geen reden vastgelegd.');
    return '<ul>' + red.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul>';
  }
  function wijzigingTekst(state, compartiment, k) {
    if (!k.handmatig) return 'Nee';
    var kol = k.kolom || {};
    var v = (state && state.verplaatsingen && kol.id && state.verplaatsingen[kol.id]) || {};
    return 'Ja, verplaatst naar ' + niveauLabel(compartiment.niveau) + '. Reden van de gebruiker: ' + (v.reden ? v.reden : 'geen reden opgegeven') + '.';
  }
  function verantwoordingRij(state, compartiment, k) {
    var kol = k.kolom || {};
    return [kol.naam || '', esc(niveauLabel(k.berekend || compartiment.niveau)), esc(niveauLabel(compartiment.niveau)),
      redenenHtml(k), esc(wijzigingTekst(state, compartiment, k))];
  }

  // ---------- contract ----------

  function bouwContract(state, compartiment, ctx) {
    var T = teksten();
    var ov = T.overeenkomst || {};
    var titelRaw = ov.titel || 'Overeenkomst uitbesteding {{aankoop}}';
    var h = [];
    h.push(stempel(ctx));
    h.push('<h1>' + t(titelRaw, ctx) + '</h1>');
    h.push(kenmerken(state, compartiment, ctx));
    h.push('<h2>Partijen</h2>');
    var aanhef = ps(ov.aanhef, ctx);
    h.push(aanhef || p('[INVULLEN: partijen en aanhef]', ctx));
    if (lijst(ov.overwegingen).length) {
      h.push('<h2>Overwegingen</h2>');
      h.push('<ol type="A">' + lijst(ov.overwegingen).map(function (o) { return '<li>' + t(o, ctx) + '</li>'; }).join('\n') + '</ol>');
    }

    var artikelen = selecteer(T.artikelen, compartiment);
    var groepen = [], index = {};
    artikelen.forEach(function (a) {
      var key = a.hoofdstuk || '';
      if (!(key in index)) { index[key] = groepen.length; groepen.push({ naam: key, items: [] }); }
      groepen[index[key]].items.push(a);
    });
    var nr = 0;
    var heeftHoofdstuk = groepen.some(function (g) { return g.naam; });
    if (artikelen.length && !heeftHoofdstuk) h.push('<h2>Artikelen</h2>');
    groepen.forEach(function (g) {
      if (g.naam) h.push('<h2>' + t(g.naam, ctx) + '</h2>');
      g.items.forEach(function (a) {
        nr++;
        h.push('<h3>Artikel ' + nr + ' ' + t(a.titel || '', ctx) + '</h3>');
        lijst(a.leden).forEach(function (lid, i) { h.push('<p>' + nr + '.' + (i + 1) + ' ' + t(lid, ctx) + '</p>'); });
        h.push(toelichting(a.toelichting, ctx));
        h.push(bron(a.bron, ctx));
      });
    });

    // maatregelen
    var aantal = maatregelenAantal(compartiment);
    h.push('<h2>Maatregelen uit de SVB-maatregelenbibliotheek</h2>');
    if (aantal > 0) {
      h.push(p('De {{aantalMaatregelen}} maatregelen van dit niveau ({{niveau}}) uit de SVB-maatregelenbibliotheek (concept, nog niet vastgesteld) worden als eisen in het Programma van Eisen toegevoegd.', ctx));
    } else {
      h.push(p('De SVB-maatregelenbibliotheek begint bij SEAL-2. Voor dit niveau gelden alleen de wettelijke eisen en uw eigen basisbeveiliging.', ctx));
    }

    h.push('<h2>Slot en ondertekening</h2>');
    h.push(ps((ov.slot), ctx));
    var sig = ['Naam', 'Functie', 'Plaats en datum', 'Handtekening'].map(function (r) { return '<p>' + r + ': [INVULLEN: ' + r.toLowerCase() + ']</p>'; }).join('');
    h.push(tabel([t('Namens {{opdrachtgever}}', ctx), t('Namens [INVULLEN: opdrachtnemer]', ctx)],
      [[markeer(sig, ctx), markeer(sig, ctx)]], ctx, true));

    // bijlagen
    var bijlagen = selecteer(T.bijlagen, compartiment);
    var bi = 0;
    bijlagen.forEach(function (b) {
      h.push('<h2>Bijlage ' + letter(bi++) + ': ' + t(b.titel || '', ctx) + '</h2>');
      h.push(ps(b.inhoud, ctx));
      h.push(toelichting(b.toelichting, ctx));
    });
    h.push('<h2>Bijlage ' + letter(bi++) + ': Gegevens in dit contract</h2>');
    h.push(p('Dit contract geldt voor de volgende gegevens. B staat voor beschikbaarheid, I voor integriteit en V voor vertrouwelijkheid.', ctx));
    h.push(gegevensBijlage(state, compartiment, ctx));
    h.push('<h2>Bijlage ' + letter(bi++) + ': Verantwoording van de indeling</h2>');
    h.push(p('Per gegeven staat hieronder welk niveau het hulpmiddel voorstelde, welk niveau is gekozen en waarom. De regels zijn voorbeeldregels (versie ' + ((regels().versie) || 'onbekend') + ').', ctx));
    h.push(verantwoordingBijlage(state, compartiment, ctx));
    h.push(voet());
    return h.filter(Boolean).join('\n');
  }

  // ---------- actielijst (uitzoeken) ----------

  function bouwActielijst(state, compartiment, ctx) {
    var h = [];
    h.push(stempel(ctx));
    h.push('<h1>' + t('Eerst uitzoeken: {{aankoop}}', ctx) + '</h1>');
    h.push(p('Voor deze gegevens kan nog geen contractsjabloon worden gemaakt. Er ontbreekt informatie. Zoek de punten hieronder eerst uit. Daarna kunt u de indeling opnieuw laten maken.', ctx));
    h.push('<h2>Wat is er nog onduidelijk?</h2>');
    var kol = compartiment.kolommen || [];
    if (!kol.length) h.push(p('Er zijn geen gegevens die nog uitgezocht moeten worden.', ctx));
    else {
      h.push('<ol>' + kol.map(function (k) {
        var kk = k.kolom || {};
        return '<li><strong>' + esc(kk.naam) + '</strong> (' + esc(soortLabel(kk.soort)) + ')' + redenenHtml(k) + '</li>';
      }).join('\n') + '</ol>');
    }
    h.push('<h2>Wat kunt u doen?</h2>');
    h.push('<ul><li>Vraag de eigenaar van het proces hoe belangrijk het proces is (kritiek, kern of ondersteunend).</li>' +
      '<li>Vraag de functionaris gegevensbescherming of de informatiebeveiliger naar het soort gegevens en de BIV-score.</li>' +
      '<li>Kunt u het niet vaststellen? Ga dan niet uit van een laag niveau. Laat het gegeven in dit compartiment staan tot het is uitgezocht.</li></ul>');
    h.push(voet());
    return h.join('\n');
  }

  function maak(state, compartiment) {
    compartiment = compartiment || { niveau: 'uitzoeken', kolommen: [], soorten: [] };
    var ctxW = { word: true, vars: basisVars(state, compartiment) };
    var ctxV = { word: false, vars: ctxW.vars };
    var uz = compartiment.niveau === 'uitzoeken';
    var bouw = uz ? bouwActielijst : bouwContract;
    var titel = uz ? vul('Eerst uitzoeken: {{aankoop}}', ctxW)
      : vul(((teksten().overeenkomst || {}).titel) || 'Overeenkomst uitbesteding {{aankoop}}', ctxW);
    var naam = slug(((state || {}).aankoop || {}).naam);
    return {
      bestandsnaam: uz ? 'eerst-uitzoeken-' + naam + '.doc' : 'contractsjabloon-' + compartiment.niveau + '-' + naam + '.doc',
      titel: titel,
      html: omhul(titel, bouw(state, compartiment, ctxW)),
      voorbeeldHtml: bouw(state, compartiment, ctxV)
    };
  }

  // ---------- verantwoording (hele indeling) ----------

  function bouwVerantwoording(state, comps, ctx) {
    var r = regels();
    var a = (state && state.aankoop) || {};
    var h = [];
    var kolTotaal = comps.reduce(function (n, c) { return n + (c.kolommen || []).length; }, 0);
    h.push(stempel(ctx));
    h.push('<h1>' + t('Verantwoording van de indeling: {{aankoop}}', ctx) + '</h1>');
    h.push('<h2>Kenmerken</h2>');
    h.push(tabel(['Kenmerk', 'Waarde'], [
      ['Opdrachtgever', t('{{opdrachtgever}}', ctx)],
      ['Uitbesteding', t('{{aankoop}}', ctx)],
      ['Kritikaliteit van het proces', esc(a.kritikaliteit || 'niet ingevuld')],
      ['Aantal gegevens', esc(String(kolTotaal))],
      ['Aantal compartimenten', esc(String(comps.length))],
      ['Datum', esc(ctx.vars.datum)],
      ['Regelversie', esc((r.versie || 'onbekend') + ', status: ' + (r.status || 'onbekend') + (r.statusTekst ? '. ' + r.statusTekst : ''))]
    ], ctx));

    h.push('<h2>Matrix en regels die zijn toegepast</h2>');
    var matrix = r.matrix;
    if (matrix) {
      h.push(p('Voorbeeldmatrix: soort gegevens tegen kritikaliteit van het proces. Dit is een eigen voorbeeldmatrix, niet de matrix van een officiële instantie.', ctx));
      var soorten = (r.gegevenssoorten || []).map(function (s) { return s.id; }).filter(function (id) { return matrix[id]; });
      if (!soorten.length) soorten = Object.keys(matrix);
      h.push(tabel(['Soort gegevens'].concat(KRITIKALITEIT.map(function (x) { return x[1]; })),
        soorten.map(function (id) {
          return [esc(soortLabel(id))].concat(KRITIKALITEIT.map(function (x) { return esc(matrix[id] && matrix[id][x[0]] ? niveauLabel(matrix[id][x[0]]) : '-'); }));
        }), ctx));
    } else h.push(p('De matrix is niet beschikbaar.', ctx));
    var nr = r.niveauRegels || [];
    if (nr.length) {
      h.push('<h3>Regels</h3>');
      h.push('<ul>' + nr.map(function (x) { return '<li>' + esc((x.id ? x.id + ': ' : '') + (x.reden || '')) + '</li>'; }).join('\n') + '</ul>');
    }

    h.push('<h2>Indeling per compartiment</h2>');
    var handmatig = [], uitzoek = [];
    comps.forEach(function (c) {
      h.push('<h3>' + esc(niveauLabel(c.niveau)) + (niveauNaam(c.niveau) ? ' ' + esc('(' + niveauNaam(c.niveau) + ')') : '') + '</h3>');
      var rijen = (c.kolommen || []).map(function (k) {
        if (k.handmatig) handmatig.push({ c: c, k: k });
        if (c.niveau === 'uitzoeken') uitzoek.push(k);
        var kol = k.kolom || {};
        var biv = bivVan(state, kol.soort);
        return [esc(kol.naam), esc(soortLabel(kol.soort)), esc('B ' + score(biv.b) + ', I ' + score(biv.i) + ', V ' + vLabel(biv.v)), redenenHtml(k)];
      });
      if (!rijen.length) rijen = [['(geen gegevens)', '', '', '']];
      h.push(tabel(['Gegeven', 'Soort', 'BIV', 'Redenen'], rijen, ctx));
    });

    h.push('<h2>Handmatige wijzigingen</h2>');
    if (!handmatig.length) h.push(p('Er zijn geen handmatige wijzigingen gedaan.', ctx));
    else h.push(tabel(['Gegeven', 'Voorgesteld', 'Gekozen', 'Reden van de gebruiker'], handmatig.map(function (x) {
      var kol = x.k.kolom || {};
      var v = (state && state.verplaatsingen && kol.id && state.verplaatsingen[kol.id]) || {};
      return [esc(kol.naam), esc(niveauLabel(x.k.berekend)), esc(niveauLabel(x.c.niveau)), esc(v.reden || 'geen reden opgegeven')];
    }), ctx));

    h.push('<h2>Nog uit te zoeken</h2>');
    var open = [];
    if (!a.kritikaliteit || a.kritikaliteit === 'onbekend') open.push('De kritikaliteit van het proces is nog niet vastgesteld.');
    var gr = (state && state.groepen) || {};
    Object.keys(gr).forEach(function (s) {
      if (gr[s].b == null || gr[s].i == null || !gr[s].v || gr[s].v === 'onbekend') open.push('De BIV-score voor "' + soortLabel(s) + '" is nog niet volledig.');
    });
    uitzoek.forEach(function (k) { open.push('Gegeven "' + ((k.kolom || {}).naam || '') + '" kan nog niet worden ingedeeld.'); });
    h.push(open.length ? '<ul>' + open.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('\n') + '</ul>' : p('Er is niets meer uit te zoeken.', ctx));

    h.push('<h2>Bronnen</h2>');
    var br = teksten().bronnen;
    br = Array.isArray(br) ? br : [];
    var bronnenHtml = br.map(function (b) {
      var url = b && typeof b.url === 'string' && /^https?:\/\//i.test(b.url) ? b.url : '';
      return '<li>' + esc(b && b.label) + (url ? ' (' + esc(url) + ')' : '') + '</li>';
    });
    bronnenHtml.push('<li>' + esc('EU Cloud Sovereignty Framework, versie 1.2.1 (SEAL-niveaus)') + '</li>');
    bronnenHtml.push('<li>' + esc('SVB-maatregelenbibliotheek (concept, nog niet vastgesteld)') + '</li>');
    h.push('<ul>' + bronnenHtml.join('\n') + '</ul>');
    h.push(voet());
    return h.join('\n');
  }

  function comps(state) {
    try { return (CS.indeling && CS.indeling.compartimenten(state)) || []; } catch (e) { return []; }
  }

  function verantwoording(state) {
    var c = comps(state);
    var ctxW = { word: true, vars: basisVars(state, null) };
    var ctxV = { word: false, vars: ctxW.vars };
    var titel = vul('Verantwoording van de indeling: {{aankoop}}', ctxW);
    return {
      bestandsnaam: 'verantwoording-' + slug(((state || {}).aankoop || {}).naam) + '.doc',
      titel: titel,
      html: omhul(titel, bouwVerantwoording(state, c, ctxW)),
      voorbeeldHtml: bouwVerantwoording(state, c, ctxV)
    };
  }

  // ---------- download (raakt document pas bij aanroep) ----------

  function bewaar(doc) {
    var blob = new Blob(['﻿' + doc.html], { type: 'application/msword' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = doc.bestandsnaam;
    a.style.display = 'none';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 100);
    return doc.bestandsnaam;
  }
  function download(state, compartiment) { return bewaar(maak(state, compartiment)); }
  function downloadVerantwoording(state) { return bewaar(verantwoording(state)); }

  CS.sjabloon = {
    maak: maak, download: download, verantwoording: verantwoording, downloadVerantwoording: downloadVerantwoording,
    slug: slug, datumNl: datumNl
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
