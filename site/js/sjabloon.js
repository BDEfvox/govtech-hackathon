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
    if (!raw || ctx.word) return '';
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
  // Zonder vastgestelde onboarding van de organisatie: dezelfde melding als op het scherm.
  function onboardingAlinea(state, ctx) {
    var o = ((state || {}).aankoop || {}).organisatie, v = null;
    try { v = o && CS.consensus ? CS.consensus.vastgesteld(o) : null; } catch (e) { v = null; }
    if (v) return '';
    return '<p class="onboarding-melding">' + (CS.esc || esc)('Uw organisatie heeft nog geen onboarding gedaan. Deze indeling moet eerst door juristen worden nagekeken.') + '</p>';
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
      tender: a.tender === 'anders' ? (a.tenderAnders || '') : tenderLabel(a.tender),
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
      ['Regelversie', esc((r.versie || 'onbekend') + ', status: ' + (r.status || 'onbekend'))]
    ];
    if (a.kritikaliteit) rijen.splice(3, 0, ['Kritikaliteit van het proces', esc(a.kritikaliteit)]);
    return tabel(['Kenmerk', 'Waarde'], rijen, ctx);
  }

  var huidigeTender = '';
  var huidigeToegevoegd = [];
  function zetKeuze(state) {
    huidigeTender = (state && state.aankoop && state.aankoop.tender) || '';
    var t = state && state.aanpassingen && state.aanpassingen.toegevoegd;
    huidigeToegevoegd = Array.isArray(t) ? t : [];
    var o = state && state.aanpassingen && state.aanpassingen.opgenomen;
    huidigeOpgenomen = (o && typeof o === 'object') ? o : {};
  }
  // Toch opgenomen eisen (per niveau): state.aanpassingen.opgenomen[niveau][eisId] = { motivering }
  var huidigeOpgenomen = {};
  function opgenomenVan(niveau, id) {
    var n = huidigeOpgenomen[niveau];
    var x = n && id != null ? n[id] : null;
    return (x && typeof x === 'object') ? x : null;
  }
  function opgenomenStore(state, compartiment) {
    if (!state.aanpassingen || typeof state.aanpassingen !== 'object') state.aanpassingen = {};
    if (!state.aanpassingen.opgenomen || typeof state.aanpassingen.opgenomen !== 'object') state.aanpassingen.opgenomen = {};
    var o = state.aanpassingen.opgenomen;
    if (!o[compartiment.niveau] || typeof o[compartiment.niveau] !== 'object') o[compartiment.niveau] = {};
    return o[compartiment.niveau];
  }
  function opnemen(state, compartiment, id, motivering) {
    opgenomenStore(state, compartiment)[id] = { motivering: String(motivering || '').trim() };
  }
  function weghalen(state, compartiment, id) {
    delete opgenomenStore(state, compartiment)[id];
  }
  function tenderLabel(id) {
    var l = Array.isArray(CS.tendersoorten) ? CS.tendersoorten : [];
    for (var n = 0; n < l.length; n++) if (l[n].id === id) return l[n].label || l[n].naam || id;
    return id || '';
  }

  function selecteer(items, compartiment) {
    var soorten = compartiment.soorten || [];
    return (Array.isArray(items) ? items : []).filter(function (x) {
      if (x && huidigeToegevoegd.indexOf(x.id) >= 0 && compartiment.niveau !== 'uitzoeken') return true;
      if (x && compartiment.niveau !== 'uitzoeken' && opgenomenVan(compartiment.niveau, x.id)) return true;
      if (!x || !Array.isArray(x.niveaus) || x.niveaus.indexOf(compartiment.niveau) < 0) return false;
      if (Array.isArray(x.alsTender) && x.alsTender.length && huidigeTender && x.alsTender.indexOf(huidigeTender) < 0) return false;
      var als = x.alsSoort;
      if (!als || (Array.isArray(als) && !als.length)) return true;
      als = Array.isArray(als) ? als : [als];
      return als.some(function (s) { return soorten.indexOf(s) >= 0; });
    });
  }

  function niveauRang(id) {
    var n = niveauObj(id);
    if (n && typeof n.rang === 'number') return n.rang;
    var m = /^seal(\d)$/.exec(String(id || ''));
    return m ? Number(m[1]) : -1;
  }
  function soortenOpsomming(ids) {
    var l = (Array.isArray(ids) ? ids : [ids]).map(function (x) { return soortLabel(x).toLowerCase(); });
    return l.length > 1 ? l.slice(0, -1).join(', ') + ' of ' + l[l.length - 1] : (l[0] || '');
  }
  // Reden waarom een artikel niet in dit compartiment komt; '' als het er wel in komt.
  function afvalReden(x, compartiment, soorten, zonderKeuze) {
    if (!x || !Array.isArray(x.niveaus) || !x.niveaus.length) return 'Van deze eis ontbreekt het niveau waarop hij geldt.';
    if (!zonderKeuze && x.id != null && huidigeToegevoegd.indexOf(x.id) >= 0) return '';
    if (!zonderKeuze && x.id != null && opgenomenVan(compartiment.niveau, x.id)) return '';
    if (x.niveaus.indexOf(compartiment.niveau) < 0) {
      var r = niveauRang(compartiment.niveau);
      var rangen = x.niveaus.map(niveauRang);
      var laagst = Math.min.apply(null, rangen), hoogst = Math.max.apply(null, rangen);
      if (laagst > r) {
        var z = typeof x.afvalredenNiveau === 'string' ? x.afvalredenNiveau : '';
        return (z && z.indexOf('Valt niet af') !== 0) ? z : 'Deze eis geldt pas vanaf SEAL-' + laagst + '.';
      }
      if (hoogst < r) return 'Vervangen door een strengere variant op dit niveau.';
      return 'Deze eis geldt niet op dit niveau.';
    }
    if (Array.isArray(x.alsTender) && x.alsTender.length && huidigeTender && x.alsTender.indexOf(huidigeTender) < 0) {
      return (typeof x.afvalredenTender === 'string' && x.afvalredenTender) || 'Deze eis geldt niet bij deze tendersoort.';
    }
    var als = x.alsSoort;
    if (als && !(Array.isArray(als) && !als.length)) {
      als = Array.isArray(als) ? als : [als];
      if (!als.some(function (s) { return soorten.indexOf(s) >= 0; })) return 'Deze eis geldt alleen als er ' + soortenOpsomming(als) + ' in het contract zitten.';
    }
    return '';
  }
  // Waarom u een weggevallen eis misschien toch wilt: afgeleid uit de motivering of het doel van het artikel.
  function tochTekst(x) {
    if (!x) return '';
    var m = x.motivering || {};
    var bron = [x.toelichting, m.conclusie, m.grondslag].filter(function (z) { return typeof z === 'string' && z.trim(); })[0];
    if (!bron) {
      var l0 = lijst(x.leden)[0];
      if (typeof l0 === 'string' && l0.trim()) return 'De eis regelt het volgende: ' + l0.trim().replace(/\{\{[^}]*\}\}/g, '...');
      return 'De eis kan helpen als uw situatie afwijkt van wat wij hebben aangenomen.';
    }
    return bron.trim();
  }
  // Elk artikel dat niet in dit compartiment komt, met de reden.
  function afgevallen(state, compartiment) {
    if (!compartiment || compartiment.niveau === 'uitzoeken') return [];
    zetKeuze(state);
    var soorten = compartiment.soorten || [];
    var uit = [];
    (Array.isArray(teksten().artikelen) ? teksten().artikelen : []).forEach(function (x, i) {
      var reden = afvalReden(x, compartiment, soorten);
      if (reden) uit.push({ id: x && x.id != null ? String(x.id) : 'artikel-' + (i + 1), titel: (x && x.titel) || 'Eis zonder titel', reden: reden, toch: tochTekst(x) });
    });
    return uit;
  }
  // Welke SVB-maatregelen worden gedekt door een opgenomen artikel, en waarom de rest niet.
  function svbOverzicht(state, compartiment) {
    var lijstM = Array.isArray(teksten().svbMaatregelen) ? teksten().svbMaatregelen : [];
    var res = { totaal: lijstM.length, opgenomen: [], nietOpgenomen: [] };
    if (!compartiment || compartiment.niveau === 'uitzoeken') return res;
    zetKeuze(state);
    var gedekt = {};
    selecteer(teksten().artikelen, compartiment).forEach(function (a) { lijst(a.svb).forEach(function (id) { gedekt[id] = true; }); });
    var r = niveauRang(compartiment.niveau);
    lijstM.forEach(function (m) {
      var item = { id: m.id, titel: m.titel || m.id };
      var laagst = Math.min.apply(null, (m.niveaus || []).map(niveauRang));
      var teLaag = !!(m.niveaus && m.niveaus.length && laagst > r);
      if (gedekt[m.id] && !teLaag) { res.opgenomen.push(item); return; }
      item.reden = teLaag ? 'Deze maatregel hoort bij SEAL-' + laagst + ' of hoger.'
        : (m.redenNietOpgenomen || 'Geen eis in dit pakket dekt deze maatregel, gezien de tendersoort en de soorten gegevens.');
      res.nietOpgenomen.push(item);
    });
    return res;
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
    artikelen = artikelen.filter(function (a) { var aa = aanpassing(state, compartiment, a.id); return !(aa && aa.vervallen); });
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
        var aaa = aanpassing(state, compartiment, a.id);
        var leden = (aaa && typeof aaa.tekst === 'string' && aaa.tekst.trim()) ? aaa.tekst.split(/\n+/).filter(Boolean) : lijst(a.leden);
        leden.forEach(function (lid, i) { h.push('<p>' + nr + '.' + (i + 1) + ' ' + t(lid, ctx) + '</p>'); });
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
      h.push(p('Op dit niveau gelden alleen de wettelijke eisen.', ctx));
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
    zetKeuze(state);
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

  // ---------- eisen met motivering (V4) ----------

  function aanpassing(state, compartiment, id) {
    var a = state && state.aanpassingen;
    var n = a && compartiment && a[compartiment.niveau];
    var x = n && id != null ? n[id] : null;
    if (!(x && typeof x === 'object') && kantoorWeg(state, id)) return { vervallen: true };
    return (x && typeof x === 'object') ? x : null;
  }
  // Een eis die de ambtenaar via het Kantoor heeft weggehaald (state.aanpassingen.kantoor) geldt niet meer; de wettelijke ondergrens blijft.
  function kantoorWeg(state, id) {
    var w = state && state.aanpassingen && state.aanpassingen.kantoor;
    if (!Array.isArray(w) || id == null || !w.some(function (x) { return x && x.soort === 'weghalen' && x.eisId === id; })) return false;
    var art = (Array.isArray(teksten().artikelen) ? teksten().artikelen : []).filter(function (a) { return a && a.id === id; })[0];
    return !(art && isWettelijk(art));
  }

  function plat(x, ctx) { return lijst(x).map(function (s) { return vul(s, ctx); }).join('\n'); }

  function soortenTekst(compartiment) {
    return (compartiment.soorten || []).map(soortLabel).join(', ');
  }

  function redenenUniek(compartiment) {
    var gezien = {}, uit = [];
    (compartiment.kolommen || []).forEach(function (k) {
      lijst(k && k.redenen).forEach(function (r) { if (!gezien[r]) { gezien[r] = 1; uit.push(r); } });
    });
    return uit.slice(0, 5);
  }

  function feitenTekst(state, compartiment, ctx) {
    var n = (compartiment.kolommen || []).length;
    var soorten = soortenTekst(compartiment);
    var v = ctx.vars;
    var delen = [n + (n === 1 ? ' gegeven' : ' gegevens') + ' in dit contract' + (soorten ? ' (soorten: ' + soorten + ')' : '') + '.'];
    if (v.tender) delen.push('Tendersoort: ' + v.tender + '.');
    if (state && state.aankoop && state.aankoop.tender === 'anders') delen.push('De tendersoort is niet uit de lijst gekozen. Alleen de basiseisen voor dit niveau zijn opgenomen. Controleer of aanvullende eisen nodig zijn.');
    delen.push('Organisatie: ' + (v.opdrachtgever || 'niet ingevuld') + '.');
    delen.push('Niveau: ' + v.niveau + (v.niveaunaam ? ' (' + v.niveaunaam + ')' : '') + '.');
    return delen.join(' ');
  }

  function bouwMotivering(state, compartiment, a, ctx) {
    var m = (a.motivering && typeof a.motivering === 'object') ? a.motivering : null;
    var feiten = feitenTekst(state, compartiment, ctx);
    var red = redenenUniek(compartiment);
    var redTekst = red.length ? 'Deze gegevens zitten op dit niveau omdat: ' + red.join(' ') : '';
    var grondslag, overweging, conclusie;
    if (m) {
      grondslag = vul(m.grondslag, ctx) || vul(a.bron, ctx) || 'Geen bron opgegeven';
      feiten = [vul(m.feiten, ctx), feiten].filter(Boolean).join(' ');
      overweging = vul(m.afweging != null ? m.afweging : m.overweging, ctx);
      conclusie = vul(m.conclusie, ctx) || 'Daarom geldt deze eis voor ' + ctx.vars.niveau + '.';
    } else {
      grondslag = vul(a.bron, ctx) || 'Geen bron opgegeven';
      overweging = plat(a.reden != null ? a.reden : a.toelichting, ctx);
      conclusie = 'Daarom geldt deze eis voor ' + ctx.vars.niveau + '.';
    }
    if (!m || !overweging) overweging = [overweging, redTekst].filter(Boolean).join(' ');
    else if (redTekst) overweging = overweging + ' ' + redTekst;
    return { grondslag: grondslag, feiten: feiten, overweging: overweging, conclusie: conclusie };
  }

  function motiveringTekst(eis) {
    if (eis.motiveringVrij) return eis.motiveringVrij;
    var m = eis.motivering || {};
    return ['Grondslag: ' + m.grondslag, 'Feiten: ' + m.feiten, 'Overweging: ' + m.overweging, 'Conclusie: ' + m.conclusie].join('\n');
  }

  // ---------- voorgestelde extra eisen (V9) ----------
  function aantalKeer(n) { return n === 1 ? '1 keer' : n + ' keer'; }
  function groepVan(tenderId) {
    var l = Array.isArray(CS.tendersoorten) ? CS.tendersoorten : [];
    for (var n = 0; n < l.length; n++) if (l[n].id === tenderId) return l[n].groep || '';
    return '';
  }
  function scoreVoor(state, art, tel) {
    var w = (regels().voorstellen) || {};
    var a = (state && state.aankoop) || {};
    var kens = Array.isArray(a.kenmerken) ? a.kenmerken : [];
    var punten = 0, redenen = [];
    var gekoppeld = kens.filter(function (kid) {
      var kk = CS.verfijningen && typeof CS.verfijningen.zoek === 'function' ? CS.verfijningen.zoek(kid) : null;
      return kk && Array.isArray(kk.eisen) && kk.eisen.indexOf(art.id) >= 0;
    });
    if (gekoppeld.length) {
      punten += w.kenmerk != null ? w.kenmerk : 3;
      redenen.push('Kenmerk: ' + gekoppeld.map(function (kid) { return CS.verfijningen.zoek(kid).label; }).join(', '));
    }
    var t = tel && tel[art.id];
    if (t && t.tender) { punten += t.tender * (w.perKeerTender != null ? w.perKeerTender : 2); redenen.push('Eerder ' + aantalKeer(t.tender) + ' toegevoegd bij deze tendersoort'); }
    if (t && t.groep) { punten += t.groep * (w.perKeerGroep != null ? w.perKeerGroep : 1); redenen.push('Eerder ' + aantalKeer(t.groep) + ' toegevoegd bij deze groep'); }
    return { score: punten, reden: redenen.join('; ') };
  }
  function tellingenVoor(state) {
    var a = (state && state.aankoop) || {};
    return (CS.leren && typeof CS.leren.tellingen === 'function') ? CS.leren.tellingen(a.organisatie || '', a.tender || '', groepVan(a.tender)) : {};
  }
  // Artikelen die in geen enkel compartiment zitten, zonder de toegevoegde eisen.
  function basisIds(state, comps) {
    var bewaard = huidigeToegevoegd;
    zetKeuze(state);
    var t = huidigeTender;
    huidigeToegevoegd = [];
    var ids = {};
    (comps || []).forEach(function (c) {
      if (!c || c.niveau === 'uitzoeken') return;
      selecteer(teksten().artikelen, c).forEach(function (x) { ids[x.id] = true; });
    });
    huidigeTender = t; huidigeToegevoegd = bewaard;
    return ids;
  }
  function voorstellen(state, comps) {
    comps = comps || compartimenten(state);
    var w = (regels().voorstellen) || {};
    var drempel = w.drempel != null ? w.drempel : 0, max = w.maximum != null ? w.maximum : 8;
    var inBasis = basisIds(state, comps);
    var tel = tellingenVoor(state);
    var toegevoegd = (state && state.aanpassingen && Array.isArray(state.aanpassingen.toegevoegd)) ? state.aanpassingen.toegevoegd : [];
    var uit = [], vast = [];
    (Array.isArray(teksten().artikelen) ? teksten().artikelen : []).forEach(function (x, i) {
      if (!x || inBasis[x.id]) return;
      var sc = scoreVoor(state, x, tel);
      var isToe = toegevoegd.indexOf(x.id) >= 0;
      var rij = { id: x.id, titel: x.titel || x.id, score: sc.score, reden: sc.reden || (isToe ? 'Door u toegevoegd.' : ''), toegevoegd: isToe, volgorde: i };
      if (isToe) vast.push(rij);
      else if (sc.score > drempel) uit.push(rij);
    });
    uit.sort(function (p, q) { return q.score - p.score || p.volgorde - q.volgorde; });
    return vast.concat(uit.slice(0, max));
  }
  // Reden bij een toegevoegde eis, voor het motiveringsdocument.
  function voorstelReden(state, id) {
    var art = (Array.isArray(teksten().artikelen) ? teksten().artikelen : []).filter(function (x) { return x && x.id === id; })[0];
    if (!art) return '';
    return scoreVoor(state, art, tellingenVoor(state)).reden || 'Door de gebruiker toegevoegd';
  }

  // ---------- wettelijke bronnen ----------
  function wetLinks() { return regels().wetLinks || {}; }
  // Herkent de wet aan het begin van een ondergrens-deel. Geen treffer: naam zonder link.
  function wetVan(deel) {
    var tekst = String(deel || '').trim();
    var links = wetLinks();
    var sleutels = Object.keys(links).sort(function (x, y) { return y.length - x.length; });
    for (var i = 0; i < sleutels.length; i++) {
      var k = sleutels[i];
      if (tekst.indexOf(k) === 0 && !/[A-Za-z0-9\u00C0-\u024F]/.test(tekst.charAt(k.length) || ' ')) return { naam: k, url: links[k] };
    }
    var m = /^(.*?)(?:\s+(?:art\.|artikel|hoofdstuk|onder)(?=\s|$).*)?$/.exec(tekst);
    return { naam: (m && m[1] ? m[1] : tekst).trim(), url: '' };
  }
  // Een ondergrens kan meer wetten noemen, gescheiden door een puntkomma.
  function wetBronnen(ondergrens) {
    return String(ondergrens || '').split(';').map(function (d) { return d.trim(); }).filter(Boolean).map(wetVan).filter(function (w) { return w.naam; });
  }
  // wettelijk is in de bron een boolean (oud) of { altijd, voorwaarde, voorwaardeTekst } (nieuw).
  // Voorzichtige kant: ook eisen die gelden zodra er persoonsgegevens of een verwerker zijn, tellen als ondergrens en kunnen niet vervallen.
  function isWettelijk(a) {
    var w = a && a.wettelijk;
    if (w === true) return true;
    if (!w || typeof w !== 'object') return false;
    return w.altijd === true || w.voorwaarde === 'persoonsgegevens' || w.voorwaarde === 'verwerker';
  }

  function wettelijkRegel(e) {
    if (!e || !e.wettelijk || !e.ondergrens) return '';
    return 'Wettelijk: ' + e.ondergrens.replace(/\.$/, '') + '. Bron: ' + (e.wetten || wetBronnen(e.ondergrens)).map(function (w) { return w.naam; }).join(', ');
  }
  // Bronnen in het sjabloon: herkenning van de bronnen uit de teksten aan de brontekst van een eis.
  var BRON_HERKENNING = {
    esb: /\bESB\b/, 'dh-edepot': /Den Haag conceptovereenkomst e-depot/, 'dh-bieb': /Nieuw Haags Bibliotheeksysteem/, gibit: /GIBIT 2025/,
    arbit: /ARBIT/, avg: /\bAVG\b/, ecsf: /EU Cloud Sovereignty Framework/, cloudbeleid: /cloudbeleid/i,
    'data-act': /Data Act/, bio: /\bBIO\b/, aw: /Aanbestedingswet/
  };
  // Genummerde lijst van alle bronnen die in de getoonde eisen voorkomen: [{ nr, id, label, url }]
  function bronnenLijst(state, comps) {
    var uit = [], gezien = {};
    function voeg(id, label, url) {
      var sleutel = url || ('id:' + id);
      if (gezien[sleutel]) return;
      gezien[sleutel] = true;
      uit.push({ nr: uit.length + 1, id: id, label: label, url: url || '' });
    }
    var bekend = Array.isArray(teksten().bronnen) ? teksten().bronnen : [];
    var alle = [];
    (comps || []).forEach(function (c) { eisen(state, c).forEach(function (e) { if (!e.vervallen) alle.push(e); }); });
    bekend.forEach(function (b) {
      var re = BRON_HERKENNING[b.id];
      if (!re) return;
      var gebruikt = alle.some(function (e) { return re.test(e.bron || '') || re.test(e.ondergrens || ''); });
      if (gebruikt) voeg(b.id, b.label || b.id, /^https?:\/\//i.test(b.url || '') ? b.url : '');
    });
    alle.forEach(function (e) {
      (e.wetten || []).forEach(function (w) { voeg('wet-' + slug(w.naam), w.naam, w.url); });
    });
    return uit;
  }

  // ---------- aftekenen ----------
  function aftekeningVan(state, compartiment, id) {
    var a = state && state.aftekeningen;
    var n = a && compartiment && a[compartiment.niveau];
    var x = n && id != null ? n[id] : null;
    return (x && typeof x === 'object') ? x : null;
  }
  function webcrypto() {
    if (root.crypto && root.crypto.subtle) return root.crypto;
    if (typeof require === 'function') { try { return require('crypto').webcrypto; } catch (e) { /* geen crypto */ } }
    return null;
  }
  // Eerste 16 hex-tekens van SHA-256.
  function kenmerkVan(invoer) {
    var cr = webcrypto();
    if (!cr) return Promise.reject(new Error('Aftekenen is hier niet mogelijk.'));
    return cr.subtle.digest('SHA-256', new TextEncoder().encode(String(invoer))).then(function (b) {
      return Array.prototype.map.call(new Uint8Array(b), function (x) { return ('0' + x.toString(16)).slice(-2); }).join('').slice(0, 16);
    });
  }
  var FUNCTIES = ['Inkoper', 'Inkoopadviseur', 'Jurist', 'Privacy officer / FG', 'CISO', 'Informatiebeveiligingsadviseur', 'Contractmanager', 'Budgethouder', 'Projectleider'];
  // keuze: een functie uit FUNCTIES of 'anders' (met vrije tekst). De functie die op het document komt staat in state.aftekenaar.functie.
  function zetAftekenaar(state, naam, keuze, anders) {
    var k = keuze === 'anders' ? 'anders' : (FUNCTIES.indexOf(keuze) >= 0 ? keuze : '');
    var vrij = String(anders || '').trim();
    state.aftekenaar = { naam: String(naam || '').trim(), keuze: k, anders: k === 'anders' ? vrij : '', functie: k === 'anders' ? vrij : k };
    return state.aftekenaar;
  }
  function aftekenaar(state) {
    var a = (state && state.aftekenaar) || {};
    return { naam: String(a.naam || '').trim(), functie: String(a.functie || '').trim() };
  }
  // Tekent de opgegeven eisen (of alle) af. Geeft een belofte met het aantal nieuwe aftekeningen.
  function aftekenen(state, compartiment, ids, nu) {
    var wie = aftekenaar(state);
    if (!wie.naam || !wie.functie) return Promise.reject(new Error('Vul naam en functie in.'));
    var tijdstip = (nu instanceof Date ? nu : new Date()).toISOString();
    var lijstE = eisen(state, compartiment).filter(function (e) {
      return !e.afgetekend && (ids ? ids.indexOf(e.id) >= 0 : !e.vervallen);
    });
    if (!state.aftekeningen || typeof state.aftekeningen !== 'object') state.aftekeningen = {};
    if (!state.aftekeningen[compartiment.niveau]) state.aftekeningen[compartiment.niveau] = {};
    return Promise.all(lijstE.map(function (e) {
      return kenmerkVan([e.id, e.tekst, wie.naam, tijdstip].join('|')).then(function (k) {
        state.aftekeningen[compartiment.niveau][e.id] = { naam: wie.naam, functie: wie.functie, tijdstip: tijdstip, kenmerk: k, tekst: e.tekst };
      });
    })).then(function () { return lijstE.length; });
  }
  function aftekeningIntrekken(state, compartiment, id) {
    var n = state && state.aftekeningen && state.aftekeningen[compartiment.niveau];
    if (n) delete n[id];
  }
  // Kenmerk over het hele document (PvE of motivering): alle actieve eisen, hun tekst en aftekening.
  var docKenmerken = {};
  function docInvoer(state, compartiment, soort) {
    var l = eisen(state, compartiment).filter(function (e) { return !e.vervallen; });
    var af = l.filter(function (e) { return e.afgetekend; });
    if (!af.length) return null;
    var laatste = af.slice().sort(function (p, q) { return p.afgetekend.tijdstip < q.afgetekend.tijdstip ? 1 : -1; })[0].afgetekend;
    return {
      laatste: laatste,
      sleutel: [soort, compartiment.niveau, laatste.naam, laatste.functie, laatste.tijdstip].concat(l.map(function (e) {
        return e.id + ':' + e.tekst + ':' + (e.afgetekend ? e.afgetekend.kenmerk : '');
      })).join('|')
    };
  }
  function documentKenmerk(state, compartiment, soort) {
    zetKeuze(state);
    var inv = docInvoer(state, compartiment, soort);
    if (!inv) return Promise.resolve('');
    return kenmerkVan(inv.sleutel).then(function (k) { docKenmerken[inv.sleutel] = k; return k; });
  }
  // Kenmerk over het hele document: alle actieve eisen van alle contracten, met hun tekst.
  function inhoudSleutel(state) {
    zetKeuze(state);
    return compartimenten(state).filter(function (c) { return c.niveau !== 'uitzoeken'; }).map(function (c) {
      return c.niveau + '=' + eisen(state, c).filter(function (e) { return !e.vervallen; }).map(function (e) { return e.id + ':' + e.tekst; }).join('|');
    }).join('||');
  }
  function documentKenmerkAlles(state) { return kenmerkVan(inhoudSleutel(state)); }
  function documentAftekenen(state, nu) {
    var wie = aftekenaar(state);
    if (!wie.naam || !wie.functie) return Promise.reject(new Error('Vul naam en functie in.'));
    var tijdstip = (nu instanceof Date ? nu : new Date()).toISOString();
    var sleutel = inhoudSleutel(state);
    return kenmerkVan([sleutel, wie.naam, wie.functie, tijdstip].join('|')).then(function (k) {
      state.documentAftekening = { naam: wie.naam, functie: wie.functie, tijdstip: tijdstip, kenmerk: k };
      return state.documentAftekening;
    });
  }
  function aftekenRegel(a) {
    return 'Afgetekend door ' + a.naam + ', ' + a.functie + ', ' + datumNl(new Date(a.tijdstip)) + ' · kenmerk ' + a.kenmerk;
  }
  function ondertekening(state, compartiment, soort) {
    var inv = docInvoer(state, compartiment, soort);
    if (!inv) return '';
    var k = docKenmerken[inv.sleutel];
    var a = inv.laatste;
    return '<h2>Ondertekening</h2>\n<p>' + esc('Naam: ' + a.naam) + '</p>\n<p>' + esc('Functie: ' + a.functie) + '</p>\n<p>' +
      esc('Datum: ' + datumNl(new Date(a.tijdstip))) + '</p>' + (k ? '\n<p>' + esc('Kenmerk: ' + k) + '</p>' : '');
  }

  function eisen(state, compartiment) {
    if (!compartiment || compartiment.niveau === 'uitzoeken') return [];
    zetKeuze(state);
    var ctx = { word: false, vars: basisVars(state, compartiment) };
    var items = selecteer(teksten().artikelen, compartiment);
    var groepen = [], idx = {};
    items.forEach(function (a, i) {
      var key = a.hoofdstuk || '';
      if (!(key in idx)) { idx[key] = groepen.length; groepen.push([]); }
      groepen[idx[key]].push([a, i]);
    });
    var uit = [], nr = 0;
    // Wettelijke eisen eerst: dat is de ondergrens.
    var volgorde = [];
    groepen.forEach(function (g) { g.forEach(function (paar) { if (isWettelijk(paar[0])) volgorde.push(paar); }); });
    groepen.forEach(function (g) { g.forEach(function (paar) { if (!isWettelijk(paar[0])) volgorde.push(paar); }); });
    [volgorde].forEach(function (g) {
      g.forEach(function (paar) {
        var a = paar[0];
        var id = a.id != null ? String(a.id) : 'artikel-' + (paar[1] + 1);
        var aa = aanpassing(state, compartiment, id);
        var eis = {
          id: id, nr: '', titel: vul(a.titel || '', ctx), hoofdstuk: vul(a.hoofdstuk || '', ctx),
          tekst: plat(a.leden, ctx), motivering: bouwMotivering(state, compartiment, a, ctx),
          bron: vul(a.bron, ctx), aangepast: false, wettelijk: isWettelijk(a),
          ondergrens: isWettelijk(a) ? vul(a.ondergrens || '', ctx) : ''
        };
        if (eis.wettelijk) eis.wetten = wetBronnen(eis.ondergrens);
        var opg = opgenomenVan(compartiment.niveau, id);
        var basisReden = opg ? afvalReden(a, compartiment, compartiment.soorten || [], true) : '';
        if (opg && basisReden) {
          eis.opgenomen = true;
          eis.opgenomenMotivering = typeof opg.motivering === 'string' ? opg.motivering : '';
          eis.motivering.feiten = [eis.motivering.feiten, 'Deze eis viel weg. Reden: ' + basisReden.replace(/\.$/, '') + '. De gebruiker heeft hem toch opgenomen.' +
            (eis.opgenomenMotivering ? ' Motivering: ' + eis.opgenomenMotivering.replace(/\.$/, '') + '.' : '')].filter(Boolean).join(' ');
        }
        if (huidigeToegevoegd.indexOf(id) >= 0 && (a.niveaus || []).indexOf(compartiment.niveau) < 0) {
          eis.toegevoegd = true;
          var rd = voorstelReden(state, id);
          eis.motivering.feiten = [eis.motivering.feiten, 'Deze eis is op verzoek toegevoegd. Reden: ' + rd.replace(/\.$/, '') + '.'].filter(Boolean).join(' ');
        }
        var gl = (!aa && !(state && state.zonderLeren) && CS.leren && typeof CS.leren.voorstel === 'function') ? CS.leren.voorstel(id, compartiment.niveau) : null;
        if (gl) {
          var zin = 'Eerder aangepast om rechtmatigheid op ' + (gl.datum || '') + '.';
          eis.geleerd = true;
          eis.motivering.feiten = [eis.motivering.feiten, zin].filter(Boolean).join(' ');
          if (gl.tekst && gl.tekst.trim()) eis.tekst = gl.tekst;
          if (gl.motivering && gl.motivering.trim()) eis.motiveringVrij = gl.motivering + '\n' + zin;
          if (gl.vervallen && !eis.wettelijk) eis.vervallen = true;
        }
        if (aa) {
          if (typeof aa.tekst === 'string' && aa.tekst.trim()) { eis.tekst = aa.tekst; eis.aangepast = true; }
          if (typeof aa.motivering === 'string' && aa.motivering.trim()) { eis.motiveringVrij = aa.motivering; eis.aangepast = true; }
          if (aa.vervallen && !eis.wettelijk) { eis.vervallen = true; eis.aangepast = true; }
          if (typeof aa.onderbouwing === 'string' && aa.onderbouwing.trim()) eis.onderbouwing = aa.onderbouwing.trim();
        }
        var aft = aftekeningVan(state, compartiment, id);
        if (aft && aft.tekst === eis.tekst) {
          eis.afgetekend = { naam: aft.naam, functie: aft.functie, tijdstip: aft.tijdstip, kenmerk: aft.kenmerk };
        }
        if (!eis.vervallen) { nr++; eis.nr = 'E-' + (nr < 10 ? '0' : '') + nr; }
        uit.push(eis);
      });
    });
    if (compartiment.losgekoppeld) {
      var n2 = uit.filter(function (e) { return !e.vervallen; }).length + 1;
      uit.push({
        id: 'combinatie-losgekoppeld', nr: 'E-' + (n2 < 10 ? '0' : '') + n2, titel: 'Losgekoppelde gegevens',
        hoofdstuk: 'Combinaties van gegevens',
        tekst: 'Gegevens die lager blijven terwijl ze deel zijn van een combinatie, krijgen alleen een pseudoniem. Er is geen koppelsleutel naar het hoogste compartiment.',
        motivering: { grondslag: 'Opschalen per combinatie van gegevens (voorlopig).', feiten: feitenTekst(state, compartiment, ctx),
          overweging: 'Een lager compartiment mag nooit een volledige combinatie bevatten, want daarmee kan een kwaadwillende misbruik maken van de gegevens.',
          conclusie: 'Daarom is koppeling met het hoogste compartiment niet mogelijk.' },
        bron: 'Voorlopige regel, nog te bevestigen door het zakelijke team.', aangepast: false, wettelijk: false, ondergrens: ''
      });
    }
    return uit;
  }

  function perHoofdstuk(lijstE) {
    var groepen = [], idx = {};
    lijstE.forEach(function (e) {
      var k = e.hoofdstuk || '';
      if (!(k in idx)) { idx[k] = groepen.length; groepen.push({ naam: k, items: [] }); }
      groepen[idx[k]].items.push(e);
    });
    return groepen;
  }
  function regelsHtml(tekst, ctx) {
    return String(tekst || '').split(/\n+/).filter(Boolean).map(function (r) { return '<p>' + markeer(esc(r), ctx) + '</p>'; }).join('\n');
  }

  function maatregelenAlinea(compartiment, ctx) {
    var aantal = maatregelenAantal(compartiment);
    return aantal > 0
      ? p('De {{aantalMaatregelen}} maatregelen van dit niveau ({{niveau}}) uit de SVB-maatregelenbibliotheek (concept, nog niet vastgesteld) worden als eisen in het Programma van Eisen toegevoegd.', ctx)
      : p('Op dit niveau gelden alleen de wettelijke eisen.', ctx);
  }

  function afgevallenHtml(state, compartiment, ctx, kop) {
    var l = afgevallen(state, compartiment);
    var h = ['<' + kop + '>' + esc('Weggevallen eisen (' + l.length + ')') + '</' + kop + '>'];
    h.push(p('Deze eisen komen niet in dit pakket. Bij elke eis staat waarom.', ctx));
    if (l.length) h.push('<ul>' + l.map(function (x) { return '<li>' + esc(x.titel + ': ' + x.reden) + '</li>'; }).join('\n') + '</ul>');
    return h.join('\n');
  }
  function svbHtml(state, compartiment, ctx, kop) {
    var o = svbOverzicht(state, compartiment);
    var h = ['<' + kop + '>' + esc('SVB-maatregelen: ' + o.opgenomen.length + ' van ' + o.totaal + ' opgenomen') + '</' + kop + '>'];
    h.push(p('Deze maatregelen uit de SVB-bibliotheek (concept) zijn niet opgenomen. Bij elke maatregel staat waarom.', ctx));
    if (o.nietOpgenomen.length) h.push('<ul>' + o.nietOpgenomen.map(function (x) { return '<li>' + esc(x.id + ' ' + x.titel + ': ' + x.reden) + '</li>'; }).join('\n') + '</ul>');
    return h.join('\n');
  }
  function bouwPve(state, compartiment, ctx) {
    var h = [stempel(ctx), '<h1>' + t('Programma van Eisen: {{aankoop}}', ctx) + '</h1>', onboardingAlinea(state, ctx), kenmerken(state, compartiment, ctx)];
    var actief = eisen(state, compartiment).filter(function (e) { return !e.vervallen; });
    var wet = actief.filter(function (e) { return e.wettelijk; });
    var rest = actief.filter(function (e) { return !e.wettelijk; });
    function eisBlok(lijstE, kopNr) {
      perHoofdstuk(lijstE).forEach(function (g) {
        if (g.naam) h.push('<h' + kopNr + '>' + esc(g.naam) + '</h' + kopNr + '>');
        g.items.forEach(function (e) {
          h.push('<p><strong>' + esc(e.nr) + ' ' + esc(e.titel) + '</strong></p>');
          h.push(regelsHtml(e.tekst, ctx));
          if (e.ondergrens) h.push('<p>' + esc(wettelijkRegel(e)) + '</p>');
          if (e.afgetekend) h.push('<p>' + esc(aftekenRegel(e.afgetekend)) + '</p>');
        });
      });
    }
    if (wet.length) {
      h.push('<h2>Wettelijke ondergrens</h2>');
      h.push(p('Deze eisen volgen uit de wet. Zij kunnen niet vervallen.', ctx));
      eisBlok(wet, 3);
    }
    h.push('<h2>Eisen</h2>');
    if (!actief.length) h.push(p('Er zijn voor dit niveau geen eisen geselecteerd.', ctx));
    eisBlok(rest, 3);
    h.push('<h2>Maatregelen uit de SVB-maatregelenbibliotheek</h2>');
    h.push(maatregelenAlinea(compartiment, ctx));
    h.push(afgevallenHtml(state, compartiment, ctx, 'h2'));
    h.push(svbHtml(state, compartiment, ctx, 'h2'));
    h.push(ondertekening(state, compartiment, 'pve'));
    h.push('<h2>Bijlage A: Gegevens in dit contract</h2>');
    h.push(p('B staat voor beschikbaarheid, I voor integriteit en V voor vertrouwelijkheid.', ctx));
    h.push(gegevensBijlage(state, compartiment, ctx));
    h.push(voet());
    return h.join('\n');
  }

  function bouwMotiveringDoc(state, compartiment, ctx) {
    var r = regels();
    var h = [stempel(ctx), '<h1>' + t('Motivering van de eisen: {{aankoop}}', ctx) + '</h1>', onboardingAlinea(state, ctx), kenmerken(state, compartiment, ctx)];
    var pd = teksten().peildatum;
    h.push(p('Regelversie: ' + (r.versie || 'onbekend') + '. ' + (pd ? 'Peildatum van de bronnen: ' + pd + '.' : 'Gemaakt op ' + datumNl() + '.'), ctx));
    var alle = eisen(state, compartiment);
    if (!alle.length) h.push(p('Er zijn voor dit niveau geen eisen geselecteerd.', ctx));
    var wetAantal = alle.filter(function (e) { return e.wettelijk; }).length;
    alle.forEach(function (e, i) {
      if (wetAantal && i === 0) h.push('<h2>Wettelijke ondergrens</h2>\n' + p('Deze eisen volgen uit de wet en kunnen niet vervallen.', ctx));
      if (wetAantal && i === wetAantal) h.push('<h2>Overige eisen</h2>');
      h.push('<h3>' + esc(e.vervallen ? 'Vervallen' : e.nr) + ' ' + esc(e.titel) + (e.wettelijk ? ' (wettelijk)' : '') + '</h3>');
      h.push('<h4>Eis</h4>');
      h.push(e.vervallen ? '<p>Deze eis is door de jurist laten vervallen.</p>' : regelsHtml(e.tekst, ctx));
      if (e.ondergrens) h.push('<p>' + esc(wettelijkRegel(e)) + '</p>');
      if (e.motiveringVrij) {
        h.push('<h4>Motivering (aangepast door de jurist)</h4>');
        h.push(regelsHtml(e.motiveringVrij, ctx));
      } else {
        [['Grondslag', 'grondslag'], ['Feiten', 'feiten'], ['Overweging', 'overweging'], ['Conclusie', 'conclusie']].forEach(function (x) {
          h.push('<h4>' + x[0] + '</h4>');
          h.push(regelsHtml(e.motivering[x[1]], ctx));
        });
      }
      if (e.onderbouwing) h.push('<h4>Onderbouwing van de afwijking</h4>\n' + regelsHtml(e.onderbouwing, ctx));
      h.push('<p>Aangepast door de jurist: ' + (e.aangepast ? 'ja' : 'nee') + '</p>');
      if (e.afgetekend) h.push('<p>' + esc(aftekenRegel(e.afgetekend)) + '</p>');
    });
    h.push(afgevallenHtml(state, compartiment, ctx, 'h2'));
    h.push(svbHtml(state, compartiment, ctx, 'h2'));
    h.push(ondertekening(state, compartiment, 'motivering'));
    h.push(voet());
    return h.join('\n');
  }

  function maakDoc(state, compartiment, voorvoegsel, titelRaw, bouw) {
    compartiment = compartiment || { niveau: 'uitzoeken', kolommen: [], soorten: [] };
    zetKeuze(state);
    var ctxW = { word: true, vars: basisVars(state, compartiment) };
    var ctxV = { word: false, vars: ctxW.vars };
    var titel = vul(titelRaw, ctxW);
    return {
      bestandsnaam: voorvoegsel + '-' + compartiment.niveau + '-' + slug(((state || {}).aankoop || {}).naam) + '.doc',
      titel: titel,
      html: omhul(titel, bouw(state, compartiment, ctxW)),
      voorbeeldHtml: bouw(state, compartiment, ctxV)
    };
  }
  function pve(state, compartiment) { return maakDoc(state, compartiment, 'programma-van-eisen', 'Programma van Eisen: {{aankoop}}', bouwPve); }
  function motivering(state, compartiment) { return maakDoc(state, compartiment, 'motivering', 'Motivering van de eisen: {{aankoop}}', bouwMotiveringDoc); }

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
      ['Regelversie', esc((r.versie || 'onbekend') + ', status: ' + (r.status || 'onbekend'))]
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

  function comps(state) { return compartimenten(state); }

  // ---------- splitsadvies en één sjabloon per tender (V5) ----------

  function kopie(x) { return JSON.parse(JSON.stringify(x || {})); }
  function buitenKolommen(state) {
    var b = (state && state.buiten) || {};
    return ((state && state.kolommen) || []).filter(function (k) { return k && b[k.id]; });
  }
  // Heeft de ambtenaar een niveau voor het hele systeem bevestigd (stap Indeling), dan is er één compartiment op dat niveau.
  function opBevestigdNiveau(state, comps) {
    var z = state && state.zelf;
    if (!z || z.bevestigd !== true || state.ingang === 'zelf' || !/^seal[0-4]$/.test(z.niveau || '')) return comps;
    var alle = comps.filter(function (c) { return c.niveau !== 'uitzoeken'; });
    if (!alle.length && !comps.length) return comps;
    var info = null;
    ((regels().niveaus) || []).forEach(function (n) { if (n.id === z.niveau) info = n; });
    var kol = [], soorten = [];
    comps.forEach(function (c) {
      (c.kolommen || []).forEach(function (e) { kol.push(e); });
      (c.soorten || []).forEach(function (s) { if (soorten.indexOf(s) < 0) soorten.push(s); });
    });
    return [{ niveau: z.niveau, info: info || niveauObj(z.niveau), kolommen: kol, soorten: soorten }];
  }
  function ruweComps(state) {
    try { return opBevestigdNiveau(state, (CS.indeling && CS.indeling.compartimenten(state)) || []); } catch (e) { return []; }
  }
  // Compartimenten zonder de gegevens die buiten de uitbesteding blijven.
  function compartimenten(state) {
    var b = (state && state.buiten) || {};
    var uit = [];
    ruweComps(state).forEach(function (c) {
      var kol = (c.kolommen || []).filter(function (e) { return !(e.kolom && b[e.kolom.id]); });
      if (!kol.length) return;
      var o = {};
      Object.keys(c).forEach(function (k) { o[k] = c[k]; });
      o.kolommen = kol;
      uit.push(o);
    });
    return uit;
  }

  function terugdraaien(state) {
    var log = state.splitsLog;
    if (!log) return;
    Object.keys(log.verpl || {}).forEach(function (kid) {
      if (log.verpl[kid] == null) { if (state.verplaatsingen) delete state.verplaatsingen[kid]; }
      else { state.verplaatsingen = state.verplaatsingen || {}; state.verplaatsingen[kid] = log.verpl[kid]; }
    });
    (log.buiten || []).forEach(function (kid) { if (state.buiten) delete state.buiten[kid]; });
    delete state.splitsLog;
  }
  // Comps zoals ze zijn zonder de gevolgen van een eerdere splitskeuze.
  function basisComps(state) {
    var k = { aankoop: state.aankoop, kolommen: state.kolommen, groepen: state.groepen,
      verplaatsingen: kopie(state.verplaatsingen), buiten: kopie(state.buiten), splitsLog: state.splitsLog ? kopie(state.splitsLog) : null };
    if (!k.splitsLog) delete k.splitsLog;
    terugdraaien(k);
    return ruweComps(k);
  }

  var SPLITS_STANDAARD = { kleinAantal: 5, kleinAandeel: 0.02, grootAandeel: 0.5 };
  function splitsRegels() {
    var sp = regels().splitsing || {};
    return { kleinAantal: sp.kleinAantal != null ? sp.kleinAantal : SPLITS_STANDAARD.kleinAantal,
      kleinAandeel: sp.kleinAandeel != null ? sp.kleinAandeel : SPLITS_STANDAARD.kleinAandeel,
      grootAandeel: sp.grootAandeel != null ? sp.grootAandeel : SPLITS_STANDAARD.grootAandeel };
  }
  // Optie 1 geldt voor een klein aantal gegevens dat een heel contract op SEAL-3 of SEAL-4 zou vragen.
  function adviesVoor(n, totaal) {
    var sp = splitsRegels();
    return (n <= sp.kleinAantal && totaal > 0 && n / totaal <= sp.kleinAandeel) ? 'buiten' : 'perceel';
  }

  // Zuinigste opzet. Geeft null als er maar één niveau is. Keuzes: buiten, perceel, hoogste, meerdere.
  function splitsAdvies(state) {
    var cs = basisComps(state).filter(function (c) { return c.niveau !== 'uitzoeken'; });
    if (cs.length < 2) return null;
    var sp = splitsRegels();
    var H = cs[0], totaal = cs.reduce(function (n, c) { return n + c.kolommen.length; }, 0);
    var klein = cs.filter(function (c) { return niveauRang(c.niveau) >= 3 && adviesVoor(c.kolommen.length, totaal) === 'buiten'; });
    var buitenCs = klein.length ? klein : [H];
    var n = buitenCs.reduce(function (m, c) { return m + c.kolommen.length; }, 0);
    var som = function (l) { return l.reduce(function (m, c) { return m + (maatregelenAantal(c) || 0); }, 0); };
    var gegevens = function (l) { return l.map(function (c) { return { niveau: c.niveau, aantal: c.kolommen.length }; }); };
    var rest = cs.filter(function (c) { return buitenCs.indexOf(c) < 0; });
    var advies, zin;
    if (klein.length) {
      advies = 'buiten';
      zin = 'Slechts ' + n + ' van de ' + totaal + ' gegevens vraagt ' + klein.map(function (c) { return niveauLabel(c.niveau); }).join(' of ') +
        '. Een heel contract op dat niveau staat daar niet in verhouding toe. De rest krijgt een perceel per niveau.';
    } else if (H.kolommen.length / totaal >= sp.grootAandeel) {
      advies = 'hoogste';
      zin = 'Minstens de helft van de gegevens zit op ' + niveauLabel(H.niveau) + '. Dan is één contract op dat niveau het zuinigst.';
    } else {
      advies = 'perceel';
      zin = 'De gegevens verdelen zich over meerdere niveaus. Eén leverancier met een eigen pakket per niveau houdt de eisen passend.';
    }
    return {
      advies: advies, hoogste: H.niveau, n: n, totaal: totaal, zin: zin,
      buitenNiveaus: buitenCs.map(function (c) { return c.niveau; }),
      opties: {
        buiten: { contracten: rest.length, leveranciers: 1, maatregelen: som(rest), gegevens: gegevens(rest) },
        perceel: { contracten: cs.length, leveranciers: 1, maatregelen: som(cs), gegevens: gegevens(cs) },
        hoogste: { contracten: 1, leveranciers: 1, maatregelen: maatregelenAantal(H) || 0, gegevens: [{ niveau: H.niveau, aantal: totaal }] },
        meerdere: { contracten: cs.length, leveranciers: cs.length, maatregelen: som(cs), gegevens: gegevens(cs) }
      }
    };
  }

  // De twee contractopties van het scherm Indeling: 'hoogste' (één contract op het hoogste niveau)
  // of 'perceel' (één contract met meerdere niveaus). Vooraf gekozen: de zuinigste volgens regels.splitsing.
  function contractAdvies(state) {
    var adv = splitsAdvies(state);
    return adv && adv.advies === 'hoogste' ? 'hoogste' : 'perceel';
  }
  function kiesContract(state, keuze) { return kiesSplits(state, keuze === 'hoogste' ? 'hoogste' : 'perceel'); }

  // keuze: 'buiten' | 'perceel' | 'hoogste' | 'meerdere'. Wisselen draait de vorige keuze eerst terug.
  function kiesSplits(state, keuze) {
    var adv = splitsAdvies(state);
    terugdraaien(state);
    state.splitsKeuze = keuze;
    if (!adv || keuze === 'perceel' || keuze === 'meerdere') return state;
    var cs = basisComps(state);
    var log = { verpl: {}, buiten: [] };
    state.verplaatsingen = state.verplaatsingen || {};
    state.buiten = state.buiten || {};
    cs.forEach(function (c) {
      if (c.niveau === 'uitzoeken') return;
      c.kolommen.forEach(function (e) {
        var kid = e.kolom && e.kolom.id;
        if (kid == null) return;
        if (keuze === 'buiten' && adv.buitenNiveaus.indexOf(c.niveau) >= 0) {
          log.buiten.push(kid); state.buiten[kid] = true;
        } else if (keuze === 'hoogste' && c.niveau !== adv.hoogste) {
          log.verpl[kid] = state.verplaatsingen[kid] ? state.verplaatsingen[kid] : null;
          state.verplaatsingen[kid] = { niveau: adv.hoogste, reden: 'Eén contract op het hoogste niveau.' };
        }
      });
    });
    state.splitsLog = log;
    return state;
  }

  function splitsTekst(state) {
    var k = state && state.splitsKeuze;
    var adv = null;
    try { adv = splitsAdvies(state); } catch (e) { adv = null; }
    if (!adv) return 'Alle gegevens zitten op één niveau. Er is één contract.';
    var H = niveauLabel(adv.hoogste);
    var lab = adv.buitenNiveaus.map(niveauLabel).join(' en ');
    if (k === 'buiten') return 'De ' + adv.n + ' gegevens op ' + lab + ' blijven buiten de uitbesteding of worden gepseudonimiseerd. De organisatie bewaart ze zelf. De rest is één uitbesteding met een perceel per niveau.';
    if (k === 'hoogste') return 'Alle gegevens staan op ' + H + ' in één contract.';
    if (k === 'meerdere') return 'Elk niveau is een eigen contract met een eigen leverancier. Elk extra contract kost aanbestedings- en beheerwerk.';
    return 'Eén leverancier. Elk niveau is een eigen perceel met een eigen eisenpakket.';
  }

  function bouwTender(state, cs, ctx) {
    var r = regels();
    var a = (state && state.aankoop) || {};
    var h = [stempel(ctx), '<h1>' + t('Contractstukken voor de tender: {{aankoop}}', ctx) + '</h1>', onboardingAlinea(state, ctx)];
    var buiten = buitenKolommen(state);
    var kolTotaal = cs.reduce(function (n, c) { return n + (c.kolommen || []).length; }, 0);
    h.push('<h2>Kenmerken</h2>');
    h.push(tabel(['Kenmerk', 'Waarde'], [
      ['Opdrachtgever', t('{{opdrachtgever}}', ctx)],
      ['Uitbesteding', t('{{aankoop}}', ctx)],
      ['Tendersoort', t('{{tender}}', ctx)],
      ['Kritikaliteit van het proces', esc(a.kritikaliteit || 'niet ingevuld')],
      ['Aantal gegevens in de uitbesteding', esc(String(kolTotaal))],
      ['Aantal percelen', esc(String(cs.filter(function (c) { return c.niveau !== 'uitzoeken'; }).length))],
      ['Datum', esc(ctx.vars.datum)],
      ['Regelversie', esc((r.versie || 'onbekend') + ', status: ' + (r.status || 'onbekend'))]
    ], ctx));
    h.push('<h2>Splitskeuze</h2>');
    h.push('<p>' + esc(splitsTekst(state)) + '</p>');
    var percelen = cs.filter(function (c) { return c.niveau !== 'uitzoeken'; });
    var alleEisen = [];
    percelen.forEach(function (c, i) {
      var cx = { word: ctx.word, vars: basisVars(state, c) };
      h.push('<h2>Perceel ' + (i + 1) + ': ' + esc(niveauLabel(c.niveau)) + (niveauNaam(c.niveau) ? ' ' + esc('(' + niveauNaam(c.niveau) + ')') : '') + '</h2>');
      h.push('<p>' + esc((c.kolommen || []).length + ((c.kolommen || []).length === 1 ? ' gegeven: ' : ' gegevens: ') + (c.kolommen || []).map(function (k) { return k.kolom && k.kolom.naam; }).filter(Boolean).join(', ')) + '</p>');
      h.push('<h3>Programma van Eisen</h3>');
      var actief = eisen(state, c).filter(function (e) { return !e.vervallen; });
      alleEisen.push({ c: c, cx: cx, lijst: eisen(state, c) });
      if (!actief.length) h.push(p('Er zijn voor dit perceel geen eisen geselecteerd.', cx));
      [['Wettelijke ondergrens (kan niet vervallen)', true], ['Overige eisen', false]].forEach(function (blok) {
        var deel = actief.filter(function (e) { return e.wettelijk === blok[1]; });
        if (!deel.length) return;
        h.push('<h4>' + esc(blok[0]) + '</h4>');
        perHoofdstuk(deel).forEach(function (g) {
          if (g.naam) h.push('<p><em>' + esc(g.naam) + '</em></p>');
          g.items.forEach(function (e) {
            h.push('<p><strong>' + esc(e.nr) + ' ' + esc(e.titel) + '</strong></p>');
            h.push(regelsHtml(e.tekst, cx));
            if (e.ondergrens) h.push('<p>' + esc(wettelijkRegel(e)) + '</p>');
          });
        });
      });
      h.push(maatregelenAlinea(c, cx));
      h.push(afgevallenHtml(state, c, cx, 'h4'));
      h.push(svbHtml(state, c, cx, 'h4'));
    });
    h.push('<h2>Motivering per eis</h2>');
    alleEisen.forEach(function (x, i) {
      h.push('<h3>Perceel ' + (i + 1) + ': ' + esc(niveauLabel(x.c.niveau)) + '</h3>');
      x.lijst.forEach(function (e) {
        h.push('<p><strong>' + esc(e.vervallen ? 'Vervallen' : e.nr) + ' ' + esc(e.titel) + '</strong></p>');
        if (e.vervallen) { h.push('<p>Deze eis is door de jurist laten vervallen.</p>'); return; }
        if (e.motiveringVrij) h.push(regelsHtml(e.motiveringVrij, x.cx));
        else {
          [['Grondslag', 'grondslag'], ['Feiten', 'feiten'], ['Overweging', 'overweging'], ['Conclusie', 'conclusie']].forEach(function (y) {
            h.push('<p><em>' + y[0] + ':</em> ' + markeer(esc(e.motivering[y[1]] || ''), x.cx) + '</p>');
          });
        }
        if (e.onderbouwing) h.push('<p><em>Onderbouwing van de afwijking:</em> ' + markeer(esc(e.onderbouwing), x.cx) + '</p>');
      });
    });
    h.push('<h2>Niet uitbesteed</h2>');
    if (!buiten.length) h.push(p('Alle gegevens zijn onderdeel van de uitbesteding.', ctx));
    else {
      h.push(p('De organisatie bewaart deze gegevens zelf. Ze vallen niet onder de contracten hierboven.', ctx));
      h.push('<ul>' + buiten.map(function (k) { return '<li>' + esc(k.naam) + ' (' + esc(soortLabel(k.soort)) + ')</li>'; }).join('\n') + '</ul>');
    }
    h.push('<h2>Nog uit te zoeken</h2>');
    var open = [];
    if (!a.kritikaliteit || a.kritikaliteit === 'onbekend') open.push('De kritikaliteit van het proces is nog niet vastgesteld.');
    var gr = (state && state.groepen) || {};
    Object.keys(gr).forEach(function (s) {
      if (gr[s].b == null || gr[s].i == null || !gr[s].v || gr[s].v === 'onbekend') open.push('De BIV-score voor "' + soortLabel(s) + '" is nog niet volledig.');
    });
    cs.filter(function (c) { return c.niveau === 'uitzoeken'; }).forEach(function (c) {
      c.kolommen.forEach(function (k) { open.push('Gegeven "' + ((k.kolom || {}).naam || '') + '" kan nog niet worden ingedeeld.'); });
    });
    h.push(open.length ? '<ul>' + open.map(function (o) { return '<li>' + esc(o) + '</li>'; }).join('\n') + '</ul>' : p('Er is niets meer uit te zoeken.', ctx));
    h.push(voet());
    return h.join('\n');
  }

  function tender(state) {
    var cs = compartimenten(state);
    zetKeuze(state);
    var ctxW = { word: true, vars: basisVars(state, null) };
    var ctxV = { word: false, vars: ctxW.vars };
    var titel = vul('Contractstukken voor de tender: {{aankoop}}', ctxW);
    return {
      bestandsnaam: 'tender-' + slug(((state || {}).aankoop || {}).naam) + '.doc',
      titel: titel,
      html: omhul(titel, bouwTender(state, cs, ctxW)),
      voorbeeldHtml: bouwTender(state, cs, ctxV)
    };
  }

  // Eén document: Programma van Eisen, motivering per eis en contractsjabloon(s) achter elkaar.
  function kaal(html) {
    return String(html)
      .replace(/<p class="conceptstempel"[\s\S]*?<\/p>/, '')
      .replace(/<h1>[\s\S]*?<\/h1>/, '')
      .replace(/<p class="onboarding-melding">[\s\S]*?<\/p>/, '')
      .replace(/<hr\/>\n<p><small>[\s\S]*?<\/small><\/p>/, '');
  }
  function bouwAlles(state, cs, ctx) {
    var percelen = cs.filter(function (c) { return c.niveau !== 'uitzoeken'; });
    var delen = [
      ['pve', 'Programma van Eisen', bouwPve],
      ['motivering', 'Motivering per eis', bouwMotiveringDoc],
      ['contract', 'Contractsjabloon', bouwContract]
    ];
    var h = [stempel(ctx), '<h1>' + t('Alle contractstukken: {{aankoop}}', ctx) + '</h1>', onboardingAlinea(state, ctx), '<h2>Inhoudsopgave</h2>'];
    var toc = [], body = [];
    delen.forEach(function (d, di) {
      percelen.forEach(function (c, ci) {
        var kopId = d[0] + '-' + c.niveau;
        var kop = 'Deel ' + (di + 1) + (percelen.length > 1 ? '.' + (ci + 1) : '') + ': ' + d[1] + ' ' + niveauLabel(c.niveau);
        toc.push('<li><a href="#' + esc(kopId) + '">' + esc(kop) + '</a></li>');
        var cx = { word: ctx.word, vars: basisVars(state, c) };
        body.push('<h1 id="' + esc(kopId) + '" style="page-break-before:always">' + esc(kop) + '</h1>');
        body.push(kaal(d[2](state, c, cx)));
      });
    });
    h.push('<ul>' + toc.join('\n') + '</ul>');
    h = h.concat(body);
    var a = state && state.documentAftekening;
    if (a) {
      h.push('<h2>Ondertekening van het hele document</h2>');
      h.push('<p>' + esc('Naam: ' + a.naam) + '</p><p>' + esc('Functie: ' + a.functie) + '</p><p>' + esc('Datum: ' + datumNl(new Date(a.tijdstip))) + '</p><p>' + esc('Kenmerk: ' + a.kenmerk) + '</p>');
    }
    h.push(voet());
    return h.join('\n');
  }
  function alles(state) {
    var cs = compartimenten(state);
    zetKeuze(state);
    var ctxW = { word: true, vars: basisVars(state, null) };
    var ctxV = { word: false, vars: ctxW.vars };
    var titel = vul('Alle contractstukken: {{aankoop}}', ctxW);
    return {
      bestandsnaam: 'alles-' + slug(((state || {}).aankoop || {}).naam) + '.doc',
      titel: titel,
      html: omhul(titel, bouwAlles(state, cs, ctxW)),
      voorbeeldHtml: bouwAlles(state, cs, ctxV)
    };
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
  function downloadTender(state) { return bewaar(tender(state)); }
  // Eerst de kenmerken over de delen berekenen, dan alles in één document bewaren.
  function downloadAlles(state) {
    var cs = compartimenten(state).filter(function (c) { return c.niveau !== 'uitzoeken'; });
    return Promise.all(cs.map(function (c) {
      return documentKenmerk(state, c, 'pve').then(function () { return documentKenmerk(state, c, 'motivering'); });
    })).then(function () { return bewaar(alles(state)); });
  }
  // Eerst het kenmerk over het hele document berekenen (asynchroon), daarna bewaren.
  function downloadPve(state, compartiment) {
    return documentKenmerk(state, compartiment, 'pve').then(function () { return bewaar(pve(state, compartiment)); });
  }
  function downloadMotivering(state, compartiment) {
    return documentKenmerk(state, compartiment, 'motivering').then(function () { return bewaar(motivering(state, compartiment)); });
  }

  CS.sjabloon = {
    maak: maak, download: download, verantwoording: verantwoording, downloadVerantwoording: downloadVerantwoording,
    eisen: eisen, pve: pve, motivering: motivering, downloadPve: downloadPve, downloadMotivering: downloadMotivering,
    afgevallen: afgevallen, voorstellen: voorstellen, voorstelReden: voorstelReden, svbOverzicht: svbOverzicht, tender: tender, downloadTender: downloadTender, compartimenten: compartimenten, buitenKolommen: buitenKolommen,
    splitsAdvies: splitsAdvies, contractAdvies: contractAdvies, kiesContract: kiesContract, adviesVoor: adviesVoor, kiesSplits: kiesSplits, splitsTekst: splitsTekst,
    wetVan: wetVan, wetBronnen: wetBronnen, wettelijkRegel: wettelijkRegel, bronnen: bronnenLijst,
    opnemen: opnemen, weghalen: weghalen, aftekenen: aftekenen, aftekeningIntrekken: aftekeningIntrekken, aftekenRegel: aftekenRegel,
    kenmerkVan: kenmerkVan, documentKenmerk: documentKenmerk, documentKenmerkAlles: documentKenmerkAlles, documentAftekenen: documentAftekenen,
    alles: alles, downloadAlles: downloadAlles, functies: FUNCTIES, zetAftekenaar: zetAftekenaar,
    motiveringTekst: motiveringTekst, slug: slug, datumNl: datumNl
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
