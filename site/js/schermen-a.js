(function (root) {
  var CS = root.CS = root.CS || {};
  CS.schermen = CS.schermen || [];

  var esc = CS.esc || function (s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  };

  /* ------------------------------------------------------------------ */
  /* Hulpfuncties                                                        */
  /* ------------------------------------------------------------------ */
  function norm(s) {
    var t = String(s == null ? '' : s).toLowerCase();
    try { t = t.normalize('NFD').replace(/[̀-ͯ]/g, ''); } catch (e) { /* oud */ }
    return t;
  }
  function bewaar(app) { if (app && typeof app.bewaar === 'function') app.bewaar(); }
  function herteken(app) { if (app && typeof app.herteken === 'function') app.herteken(); }
  // Het ene ingeklapte blok per stap met alles wat secundair is. Leeg: niets tonen.
  function meerHtml(inhoud, sleutel, open, id) {
    return inhoud ? '<details class="uitklap meer" data-sleutel="' + (sleutel || 'meer') + '"' + (id ? ' id="' + id + '"' : '') + (open ? ' open' : '') + '><summary>Meer</summary>' + inhoud + '</details>' : '';
  }
  CS.meerHtml = meerHtml;
  function meervoud(n, een, meer) { return n + ' ' + (n === 1 ? een : meer); }

  // Oude bewaarde state: tekst uit de oude wijzen 'beschrijven', 'woorden' en 'document' (state.invoer.tekst) komt in de richtlijnen
  // als die nog leeg zijn. Eén keer: daarna beslist alleen het vak "Richtlijnen voor deze tender".
  function migreer(state) {
    if (!state || typeof state !== 'object') return state;
    var i = state.invoer;
    if (!i || typeof i !== 'object' || Array.isArray(i) || i.naarRichtlijnen === true) return state;
    if (typeof i.tekst !== 'string' || !i.tekst.trim()) return state;
    if (!state.aankoop || typeof state.aankoop !== 'object') state.aankoop = {};
    var a = state.aankoop;
    if (typeof a.richtlijnen !== 'string') a.richtlijnen = '';
    if (!a.richtlijnen.trim()) a.richtlijnen = i.tekst;
    i.naarRichtlijnen = true;
    return state;
  }
  CS.migreerState = migreer;

  function aankoopVan(state) {
    migreer(state);
    if (!state.aankoop) state.aankoop = {};
    var a = state.aankoop;
    ['naam', 'organisatie', 'organisatieGroep', 'bestuurslaag', 'kritikaliteit', 'tender'].forEach(function (k) {
      if (typeof a[k] !== 'string') a[k] = '';
    });
    if (!a.kritikaliteit) a.kritikaliteit = 'kern';
    if (!Array.isArray(a.kenmerken)) a.kenmerken = [];
    if (typeof a.richtlijnen !== 'string') a.richtlijnen = '';
    return a;
  }
  function keuzeLijst(state) {
    if (!Array.isArray(state.gekozenItems)) state.gekozenItems = [];
    return state.gekozenItems;
  }
  function regels() { return CS.regels || {}; }

  function soorten() {
    var s = regels().gegevenssoorten;
    if (s && s.length) return s;
    return [
      { id: 'openbaar', label: 'Openbare gegevens', uitleg: '', voorbeelden: '' },
      { id: 'wettelijk', label: 'Door wet- en regelgeving gebonden gegevens', uitleg: '', voorbeelden: '' },
      { id: 'persoonsgegevens', label: 'Persoonsgegevens', uitleg: '', voorbeelden: '' },
      { id: 'bijzonder', label: 'Bijzondere persoonsgegevens', uitleg: '', voorbeelden: '' },
      { id: 'staatsgeheim', label: 'Staatsgeheimen', uitleg: '', voorbeelden: '' },
      { id: 'onbekend', label: 'Nog onbekend', uitleg: '', voorbeelden: '' }
    ];
  }
  function soortLabel(id) {
    var l = soorten();
    for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i].label;
    return id || '';
  }

  /* ------------------------------------------------------------------ */
  /* Catalogus-opzoeking (met cache)                                     */
  /* ------------------------------------------------------------------ */
  var cache = { n: -1, items: null, perId: {}, perDomein: {}, zoek: {} };
  function catalogus() {
    var items = (CS.catalogus && CS.catalogus.items) || [];
    if (cache.items !== items || cache.n !== items.length) {
      cache = { n: items.length, items: items, perId: {}, perDomein: {}, zoek: {} };
      items.forEach(function (it) {
        cache.perId[it.id] = it;
        (cache.perDomein[it.domein] = cache.perDomein[it.domein] || []).push(it);
        cache.zoek[it.id] = norm(it.label + ' ' + (it.trefwoorden || []).join(' '));
      });
    }
    return cache;
  }
  function domeinen() { return (CS.catalogus && CS.catalogus.domeinen) || []; }

  /* ------------------------------------------------------------------ */
  /* Kolommen samenstellen uit bestand, zelf getypt en keuze             */
  /* ------------------------------------------------------------------ */
  /* ------------------------------------------------------------------ */
  /* Plakken: kolomnamen uit Excel, Word, query-resultaat of lijst       */
  /* ------------------------------------------------------------------ */
  var PLAK_BLAD = 'Geplakte kolommen', MAX_PLAK = 5000;
  function schoonCel(c) {
    var t = String(c).trim();
    var m = /^(["'])(.*)\1$/.exec(t);
    return m ? m[2].trim() : t;
  }
  function splitKomma(r) {
    var uit = [], cel = '', q = false;
    for (var i = 0; i < r.length; i++) {
      var ch = r.charAt(i);
      if (ch === '"') q = !q;
      if (ch === ',' && !q) { uit.push(cel); cel = ''; } else cel += ch;
    }
    uit.push(cel);
    return uit;
  }
  function plakBladen(tekst) {
    var regels = String(tekst || '').split(/\r?\n/).filter(function (r) {
      return r.trim() && !/^[\s\-+|=]+$/.test(r);
    });
    if (!regels.length) return [];
    var komma = regels.every(function (r) { return r.indexOf(',') >= 0; });
    var rijen = regels.map(function (r) {
      var c;
      if (r.indexOf('\t') >= 0) c = r.split('\t');
      else if (r.indexOf(';') >= 0) c = r.split(';');
      else if (r.indexOf('|') >= 0) c = r.split('|');
      else if (komma) c = splitKomma(r);
      else c = [r];
      return c.map(schoonCel).filter(function (x) { return x; });
    }).filter(function (r) { return r.length; });
    // Kop met gegevensrijen eronder: lees alleen de kop.
    if (rijen.length > 1 && rijen[0].length > 2 && rijen.every(function (r) { return r.length === rijen[0].length; })) rijen = [rijen[0]];
    if (!rijen.length) return [];
    function kopwoord(t) { return String(t).toLowerCase().replace(/\s+/g, '_'); }
    var kop = rijen[0].length === 2 && /^(table_?name|tabel(naam)?|table)$/.test(kopwoord(rijen[0][0])) &&
      /^(column_?name|kolom(naam)?|column)$/.test(kopwoord(rijen[0][1]));
    var rest = kop ? rijen.slice(1) : rijen;
    var tweeKol = rest.length > 0 && rest.every(function (r) { return r.length === 2; });
    var herhaald = false;
    if (tweeKol && !kop) {
      var gezien = {};
      rest.forEach(function (r) { if (gezien[r[0]]) herhaald = true; gezien[r[0]] = true; });
    }
    var bladen = [], perBlad = {}, n = 0, dubbel = {};
    function voeg(blad, naam) {
      if (n >= MAX_PLAK) return;
      var sl = blad + '\u0001' + naam.toLowerCase();
      if (dubbel[sl]) return;
      dubbel[sl] = true; n++;
      if (!perBlad[blad]) { perBlad[blad] = { naam: blad, kolommen: [] }; bladen.push(perBlad[blad]); }
      perBlad[blad].kolommen.push(naam);
    }
    if (tweeKol && (kop || herhaald)) {
      rest.forEach(function (r) { voeg(r[0], r[1]); });
    } else {
      rijen.forEach(function (r) { r.forEach(function (c) { voeg(PLAK_BLAD, c); }); });
    }
    return bladen;
  }

  // Invoer zonder database: antwoorden op vragen of een omgezette beschrijving (state.invoer).
  function invoerVan(state) {
    var i = state.invoer;
    if (!i || typeof i !== 'object' || Array.isArray(i)) i = state.invoer = {};
    if (typeof i.wijze !== 'string') i.wijze = '';
    if (i.wijze === 'woorden' || i.wijze === 'document') i.wijze = 'beschrijven';   // oude bewaarde state: één samengevoegde wijze, tekst blijft in i.tekst
    if (typeof i.tekst !== 'string') i.tekst = '';
    if (!i.waarden || typeof i.waarden !== 'object' || Array.isArray(i.waarden)) i.waarden = {};
    if (typeof i.omgezet !== 'boolean') i.omgezet = false;
    if (typeof i.bron !== 'string') i.bron = '';
    return i;
  }
  // Lichte route volgens de yaml (CS.tenderinvoer.lichteRoute): alleen de korte vragen, zonder controle- en indelingsstap.
  function lichteRouteVan(state) {
    var ti = CS.tenderinvoer;
    if (CS.lichteRouteActief !== true || !ti || typeof ti.lichteRoute !== 'function' || !state || state.ingang === 'zelf') return { licht: false, reden: '', label: '' };
    return ti.lichteRoute((state.aankoop || {}).tender || '');
  }
  CS.lichteRoute = function (state) { return lichteRouteVan(state).licht === true; };

  function wijzeVan(state) {
    if (lichteRouteVan(state).licht) return 'vragen';
    var w = invoerVan(state).wijze;
    if (w) return w;
    if (state.invoer.omgezet) return 'beschrijven';
    return (state.bron || state.aanlevering || (state.kolommen || []).some(function (k) { return k.blad !== AFGELEID_BLAD; })) ? 'bestand' : '';   // '' = de gegevens volgen uit de tender
  }

  // Gegevens die uit de tender volgen: de soorten gegevens van de tendersoort en wat de richtlijnen noemen (bestaande herkenning, geen taalmodel).
  // De ambtenaar zet ze aan of uit; wat uit staat bewaart state.gegevensUit (sleutels).
  var AFGELEID_BLAD = 'Uw tender';
  function gegevenSleutel(naam) { return norm(naam).replace(/[^a-z0-9]+/g, ' ').trim(); }
  function afgeleideGegevens(state) {
    var a = aankoopVan(state), uit = [], gezien = {}, ind = CS.indeling;
    if (!ind) return uit;
    function voeg(naam, soort, itemId, reden) {
      var k = gegevenSleutel(naam);
      if (!k || gezien[k]) return;
      gezien[k] = true;
      uit.push({ sleutel: k, naam: naam, soort: soort, itemId: itemId || null, reden: reden });
    }
    var ts = null;
    (Array.isArray(CS.tendersoorten) ? CS.tendersoorten : []).forEach(function (t) { if (t.id === a.tender) ts = t; });
    ((ts && ts.datasoorten) || []).forEach(function (naam) {
      var r = ind.herkenKolom(naam, a.bestuurslaag);
      voeg(naam, r.soort, r.itemId, 'Hoort bij deze tender.');
    });
    if (typeof ind.herkenTekst === 'function') {
      ind.herkenTekst(a.richtlijnen || '').forEach(function (g) { voeg(g.naam, g.soort, g.itemId, g.reden); });
    }
    return uit;
  }
  CS.afgeleideGegevens = function (state) { return afgeleideGegevens(state).filter(function (g) { return gegevensUitLijst(state).indexOf(g.sleutel) < 0; }); };
  function gegevensUitLijst(state) {
    if (!Array.isArray(state.gegevensUit)) state.gegevensUit = [];
    return state.gegevensUit;
  }
  function afgeleideKolommen(state) {
    var uit = gegevensUitLijst(state);
    return afgeleideGegevens(state).filter(function (g) { return uit.indexOf(g.sleutel) < 0; }).map(function (g) {
      return { blad: AFGELEID_BLAD, naam: g.naam, itemId: g.itemId, regelId: g.itemId, soort: g.soort, voorstelSoort: g.soort, reden: g.reden, handmatig: false };
    });
  }
  // Is de gegevenslijst de afgeleide (en niet een bestand, plakwerk, keuze of antwoorden uit "Meer")?
  function afgeleidActief(state) {
    var k = state.kolommen || [];
    return !k.length || k.every(function (x) { return x.blad === AFGELEID_BLAD; });
  }
  // Na een wijziging van tendersoort of richtlijnen: de afgeleide lijst opnieuw opbouwen (andere bronnen blijven ongemoeid).
  function herleid(state) {
    if (afgeleidActief(state)) bouwKolommen(state);
  }
  function invoerActief(state) {
    var w = wijzeVan(state);
    return w === 'vragen' || (w === 'beschrijven' && state.invoer.omgezet);
  }

  function bouwKolommen(state) {
    var oud = {};
    (state.kolommen || []).forEach(function (k) { oud[k.blad + '\u0001' + k.naam] = k; });
    var vorigeSig = (state.kolommen || []).map(function (k) { return k.blad + '\u0001' + k.naam; }).join('\u0002');
    var nieuw = [];
    var ind = CS.indeling;
    var org = aankoopVan(state).organisatie;
    var bekend = {};
    soorten().forEach(function (s) { bekend[s.id] = true; });
    if (invoerActief(state) && CS.tenderinvoer) {
      nieuw = CS.tenderinvoer.naarKolommen(aankoopVan(state).tender, state.invoer.waarden);
    } else if (ind) {
      if (state.bestand && state.bestand.bladen && ind.kolommenUitBestand) {
        nieuw = nieuw.concat(ind.kolommenUitBestand(state.bestand) || []);
      }
      var plak = plakBladen(state.plakTekst);
      if (plak.length && ind.kolommenUitBestand) {
        nieuw = nieuw.concat(ind.kolommenUitBestand({ bestandsnaam: 'Geplakt', soort: 'handmatig', bladen: plak }) || []);
      }
      var keuze = keuzeLijst(state);
      if (keuze.length && ind.kolommenUitKeuze) {
        nieuw = nieuw.concat(ind.kolommenUitKeuze(keuze) || []);
      }
    }
    if (!nieuw.length) nieuw = afgeleideKolommen(state);
    nieuw = nieuw.map(function (k, i) {
      var c = {};
      for (var p in k) if (Object.prototype.hasOwnProperty.call(k, p)) c[p] = k[p];
      c.id = 'k' + (i + 1);
      var eerder = CS.geheugen && org && c.blad !== 'Uw antwoorden' ? CS.geheugen.voorstel(org, c.naam) : null;
      if (eerder && bekend[eerder]) {
        c.voorstelSoort = eerder; c.soort = eerder; c.reden = 'Eerder zo ingedeeld door uw organisatie.';
      }
      if (!c.voorstelSoort) c.voorstelSoort = c.soort || 'onbekend';
      if (!c.soort) c.soort = c.voorstelSoort;
      var o = oud[c.blad + '\u0001' + c.naam];
      if (o && o.handmatig && o.soort) c.soort = o.soort;
      c.handmatig = c.soort !== c.voorstelSoort;
      return c;
    });
    var nieuweSig = nieuw.map(function (k) { return k.blad + '\u0001' + k.naam; }).join('\u0002');
    if (nieuweSig !== vorigeSig) state.gegevensBevestigd = false;
    state.kolommen = nieuw;
  }

  /* ================================================================== */
  /* Scherm 0: start                                                     */
  /* ================================================================== */
  function sealNiveaus() {
    var n = regels().niveaus;
    var uit = [];
    if (n && n.length) {
      n.forEach(function (x) { if (/^seal[0-4]$/.test(x.id)) uit.push(x); });
      uit.sort(function (a, b) { return (a.rang || 0) - (b.rang || 0); });
    }
    if (uit.length) return uit;
    return [
      { label: 'SEAL-0', naam: 'Geen soevereiniteit', uitleg: '' },
      { label: 'SEAL-1', naam: 'Juridische soevereiniteit', uitleg: 'EU-recht geldt formeel.' },
      { label: 'SEAL-2', naam: 'Datasoevereiniteit', uitleg: '' },
      { label: 'SEAL-3', naam: 'Digitale weerbaarheid', uitleg: '' },
      { label: 'SEAL-4', naam: 'Volledige digitale soevereiniteit', uitleg: '' }
    ];
  }

  // Voorbeeldcasussen: vult de state en slaat de eerste schermen over.
  function casussenHtml() {
    var l = Array.isArray(CS.casussen) ? CS.casussen : [];
    if (!l.length) return '';
    return '<section class="casussen" aria-labelledby="casussen-kop"><h2 class="tussenkop" id="casussen-kop">Probeer een voorbeeld</h2>' +
      '<p class="toelichting">Een voorbeeld vult alles in en brengt u direct bij de controle van de gegevens. De kolomnamen zijn een aanname.</p>' +
      '<ul class="casussen__lijst">' + l.map(function (c) {
        return '<li class="casussen__item"><button type="button" class="knop knop--secundair casussen__knop" data-casus="' + esc(c.id) + '">' +
          '<span class="casussen__titel">' + esc(c.titel) + '</span> <span class="casussen__label">Voorbeeld</span></button>' +
          '<span class="toelichting casussen__kort">' + esc(c.kort || '') + '</span></li>';
      }).join('') + '</ul></section>';
  }

  function laadCasus(state, c) {
    state.aankoop = {
      naam: 'Voorbeeld: ' + c.titel, organisatie: c.organisatie || '', organisatieGroep: c.organisatieGroep || '',
      bestuurslaag: c.bestuurslaag || '', kritikaliteit: c.kritikaliteit || 'kern', tender: c.tender || '', tenderAnders: '', kenmerken: []
    };
    state.bron = c.bron || 'computer';
    state.aanlevering = 'bestand';
    state.bestand = null;
    state.gekozenItems = [];
    state.plakTekst = (c.kolommen || []).join('\n');
    state.groepen = {}; state.verplaatsingen = {}; state.aanpassingen = {}; state.aftekeningen = {};
    ui.modus = 'plak'; ui.zoek = '';
    bouwKolommen(state);
    state.gegevensBevestigd = false;
    state.ingang = 'gegevens';
    // De voorbeeldcasus kent de scope en omvang van de inkoop; de ambtenaar krijgt daar geen vragen over.
    var z = zelfVan(state), sel = c.selectie || null;
    z.niveau = ''; z.voorstel = ''; z.bevestigd = false; z.onderbouwing = '';
    z.scopes = sel && Array.isArray(sel.scope) ? sel.scope.slice() : [];
    z.scope = z.scopes[0] || '';
    z.omvang = sel && sel.applicaties ? (sel.applicaties >= 20 ? 'groot' : (sel.applicaties >= 2 ? 'middel' : 'klein')) : '';
    z.tender2 = '';
    z.tenders = sel && sel.tender ? (Array.isArray(sel.tender) ? sel.tender.slice() : [sel.tender]) : [];
  }
  CS.laadCasus = laadCasus;

  CS.schermen.push({
    id: 'start', volgorde: 0, titel: 'Contractsjablonen die passen bij uw gegevens', kort: 'Start',
    volgendeTekst: 'Start', inVoortgang: false,
    render: function () {
      return '<div class="melding melding--info"><p>Uw bestand blijft op uw computer.</p></div>' + casussenHtml();
    },
    koppel: function (el, state, app) {
      el.addEventListener('click', function (e) {
        var b = e.target && e.target.closest ? e.target.closest('button[data-casus]') : null;
        if (!b) return;
        var c = null, l = CS.casussen || [];
        for (var n = 0; n < l.length; n++) if (l[n].id === b.getAttribute('data-casus')) c = l[n];
        if (!c) return;
        laadCasus(state, c);
        bewaar(app);
        if (app && typeof app.gaNaar === 'function') app.gaNaar('gegevens');
      });
    },
    valideer: function () { return []; }
  });

  /* ================================================================== */
  /* Scherm 1: aankoop                                                   */
  /* ================================================================== */
  var MAX_ORG = 400;

  function aankoopRender(state) {
    if (CS.toonIngangen !== true && state.ingang === 'zelf') state.ingang = 'gegevens';   // één route: de gegevensroute
    var a = aankoopVan(state);
    return '' +
      '<div class="veld">' +
      '<label class="veld__label" for="aankoop-organisatie">Voor welke organisatie werkt u?</label>' +
      '<label class="verborgen" for="aankoop-organisatie-soort">Soort organisatie</label>' +
      '<select class="keuze" id="aankoop-organisatie-soort">' + soortOpties() + '</select>' +
      '<div class="zoeklijst">' +
      '<div class="rij">' +
      '<input class="invoer zoeklijst__invoer" id="aankoop-organisatie" type="text" role="combobox" autocomplete="off" ' +
      'aria-expanded="false" aria-controls="aankoop-organisatie-lijst" aria-autocomplete="list" ' +
      'value="' + esc(a.organisatie) + '">' +
      '<button type="button" class="knop knop--secundair knop--pijl" id="aankoop-organisatie-knop" aria-controls="aankoop-organisatie-lijst" ' +
      'aria-expanded="false" aria-label="Toon de hele lijst met organisaties"><svg class="pijl" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false"><path d="M6 9l6 6 6-6" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '</div>' +
      '<ul class="zoeklijst__opties" id="aankoop-organisatie-lijst" role="listbox" aria-label="Organisaties" hidden style="display:none"></ul>' +
      '<div class="verborgen" id="aankoop-organisatie-status" aria-live="polite"></div>' +
      '</div></div>' +

      tenderVeld(a) + (CS.toonIngangen === true ? ingangHtml(state) : '');
  }

  // Ingang: het niveau zelf invullen of gegevens aanleveren (de bestaande route).
  function zelfVan(state) {
    if (state.ingang !== 'zelf') state.ingang = 'gegevens';
    if (!state.zelf || typeof state.zelf !== 'object') state.zelf = {};
    ['niveau', 'scope', 'omvang', 'via'].forEach(function (k) { if (typeof state.zelf[k] !== 'string') state.zelf[k] = ''; });
    if (state.ingang !== 'zelf') state.zelf.via = '';
    if (!state.zelf.omvang && state.ingang === 'zelf') state.zelf.omvang = 'klein';
    return state.zelf;
  }
  function optieLijst(items, gekozen) {
    return '<option value="">Kies</option>' + items.map(function (x) {
      return '<option value="' + esc(x[0]) + '"' + (gekozen === x[0] ? ' selected' : '') + '>' + esc(x[1]) + '</option>';
    }).join('');
  }
  function ingangHtml(state) {
    var z = zelfVan(state), zelf = state.ingang === 'zelf', formule = zelf && z.via === 'formule';
    var kan = !!(CS.formuleUi && CS.formuleUi.beschikbaar());
    var h = '<fieldset class="keuzegroep"><legend class="keuzegroep__legenda">Hoe wilt u het niveau bepalen?</legend>' +
      '<label class="vinkje"><input type="radio" name="ingang" data-ingang="zelf"' + (zelf && !formule ? ' checked' : '') + '><span>Ik weet het niveau of profiel al</span></label>' +
      (kan ? '<label class="vinkje"><input type="radio" name="ingang" data-ingang="formule"' + (formule ? ' checked' : '') + '><span>Ik bepaal het niveau met de SEAL-formule</span></label>' : '') +
      '<label class="vinkje"><input type="radio" name="ingang" data-ingang="gegevens"' + (zelf ? '' : ' checked') + '><span>Ik lever gegevens aan</span></label></fieldset>';
    if (!zelf || !CS.selectie || !CS.selectieregels) return h;
    var niveaus = [0, 1, 2, 3, 4].map(function (n) { return ['seal' + n, 'SEAL-' + n]; })
      .concat(['A', 'B', 'C'].map(function (p) { return ['profiel' + p, 'Profiel ' + p]; }));
    var sc = CS.selectie.scopes(), ok = CS.selectie.omvangKlassen();
    var scopes = Object.keys(sc).map(function (k) { return [k, sc[k].omschrijving]; });
    var klassen = Object.keys(ok).map(function (k) { return [k, ok[k].omschrijving]; });
    return h + (formule ? CS.formuleUi.blokHtml(z) : '<div class="veld"><label class="veld__label" for="zelf-niveau">SEAL-niveau of profiel</label>' +
      '<select class="keuze" id="zelf-niveau">' + optieLijst(niveaus, z.niveau) + '</select></div>') +
      '<div class="veld"><label class="veld__label" for="zelf-scope">Scope</label>' +
      '<select class="keuze" id="zelf-scope">' + optieLijst(scopes, z.scope) + '</select></div>' +
      '<div class="veld"><label class="veld__label" for="zelf-omvang">Omvang</label>' +
      '<select class="keuze" id="zelf-omvang">' + optieLijst(klassen, z.omvang).replace('<option value="">Kies</option>', '') + '</select></div>';
  }

  // Keuze "Waarvoor is de tender?": alleen zichtbaar als CS.tendersoorten is geladen.
  function tenderVeld(a) {
    var lijst = Array.isArray(CS.tendersoorten) ? CS.tendersoorten : [];
    if (!lijst.length) return '';
    var groepen = [], per = {};
    lijst.forEach(function (t) {
      var g = t.groep || '';
      if (!per[g]) { per[g] = []; groepen.push(g); }
      per[g].push(t);
    });
    var html = '<option value="">Kies</option><option value="anders"' + (a.tender === 'anders' ? ' selected' : '') + '>Anders</option>';
    groepen.forEach(function (g) {
      var opties = per[g].map(function (t) {
        return '<option value="' + esc(t.id) + '"' + (a.tender === t.id ? ' selected' : '') + '>' + esc(t.label || t.naam || t.id) + '</option>';
      }).join('');
      html += g ? '<optgroup label="' + esc(g) + '">' + opties + '</optgroup>' : opties;
    });
    return richtlijnenHtml(a) +
      '<div class="veld"><label class="veld__label" for="aankoop-tender">Waarvoor is de tender?</label>' +
      '<select class="keuze" id="aankoop-tender">' + html + '</select>' +
      '<div id="aankoop-tender-voorstel" aria-live="polite">' + tenderVoorstelHtml(a) + '</div></div>' +
      '<div class="veld" id="aankoop-anders-veld"' + (a.tender === 'anders' ? '' : ' hidden style="display:none"') + '>' +
      '<label class="veld__label" for="aankoop-anders">Wat is het onderwerp?</label>' +
      '<input class="invoer" type="text" id="aankoop-anders" autocomplete="off" value="' + esc(a.tenderAnders || '') + '">' +
      '<div id="aankoop-anders-voorstellen" aria-live="polite">' + voorstellenHtml(a.tenderAnders || '') + tenderSpellingHtml(a.tenderAnders || '') + '</div></div>' +
      '<details class="uitklap meer" data-sleutel="meer" id="aankoop-meer"' + (kenmerkenHtml(a) ? '' : ' hidden style="display:none"') + '><summary>Meer</summary><div id="aankoop-kenmerken">' + kenmerkenHtml(a) + '</div></details>';
  }

  // Het ene invoervak: typen of plakken, of een Word- of PDF-bestand (de tekst komt in hetzelfde vak), met aanbevelingen uit vergelijkbare tenders.
  function richtlijnenHtml(a) {
    return '<div class="veld"><label class="veld__label" for="aankoop-richtlijnen">Richtlijnen voor deze tender</label>' +
      '<textarea class="invoer plak__vak" id="aankoop-richtlijnen" rows="8" maxlength="40000">' + esc(a.richtlijnen || '') + '</textarea></div>' +
      '<div class="veld"><label class="veld__label" for="aankoop-document">Word- of PDF-bestand</label>' +
      '<input class="invoer" type="file" id="aankoop-document" accept=".docx,.pdf,.txt">' +
      '<div id="aankoop-document-status" aria-live="polite"></div>' +
      '<div class="aanbevelingen" id="aanbevelingen-woorden" aria-live="polite">' + aanbevelingenHtml(a.richtlijnen, a.tender) + '</div></div>';
  }
  function aanbevelingenHtml(tekst, tender) {
    var AB = CS.aanbevelingen;
    if (!AB || !String(tekst || '').trim()) return '';
    var r = AB.geef(tekst, { tendersoort: tender });
    var h = '';
    if (r.tenders.length) {
      h += '<h3 class="aanbevelingen__kop">Vergelijkbare tenders</h3><ul class="lijst">' + r.tenders.map(function (t) {
        return '<li><a href="' + esc(t.url) + '" target="_blank" rel="noopener">' + esc(t.titel) + '</a> (' + esc(t.organisatie) + (t.jaar ? ', ' + t.jaar : '') + ')</li>';
      }).join('') + '</ul>';
    }
    if (r.onderwerpen.length) {
      h += '<h3 class="aanbevelingen__kop">Vaak genoemd in vergelijkbare tenders</h3><p>' + r.onderwerpen.map(function (o) {
        return '<button type="button" class="knop knop--secundair knop--klein" data-aanbeveling="' + esc(o.tekst) + '">+ ' + esc(o.tekst) + '</button>';
      }).join(' ') + '</p>';
    }
    return h;
  }

  // Tendersoort voorstellen uit de tekst: woordovereenkomst met de naam en de gegevens van elke tendersoort, zwaarder voor zeldzame woorden.
  // Vaste regels, geen taalmodel; de ambtenaar beslist met één klik.
  var TS_STOP = {};
  ('voor met bij als dat dit deze die wij zijn wordt worden door ook naar niet aan uit over onder tot dan maar nog meer alle andere kan moet moeten willen heeft hebben ons onze hun haar zich wat wie hoe waar wanneer omdat zodat tussen binnen eventueel inclusief gemeente organisatie diensten dienst nieuwe nieuw gaan graag eisen eis richtlijnen tender').split(' ').forEach(function (w) { TS_STOP[w] = 1; });
  function tsStam(w) {
    if (w.length > 6 && /(en|er)$/.test(w)) return w.slice(0, -2);
    if (w.length > 5 && /(s|e)$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function tsStammen(t) {
    var uit = [], gezien = {};
    zonderDiakrieten(t).split(/[^a-z0-9]+/).forEach(function (w) {
      if (w.length < 4 || TS_STOP[w] || /^\d+$/.test(w)) return;
      var x = tsStam(w);
      if (!gezien[x]) { gezien[x] = 1; uit.push(x); }
    });
    return uit;
  }
  var tsIndex = null;
  function tsBouw() {
    var lijst = Array.isArray(CS.tendersoorten) ? CS.tendersoorten : [];
    if (tsIndex && tsIndex.lijst === lijst) return tsIndex;
    var df = {}, rijen = lijst.map(function (t) {
      var naam = tsStammen(t.label || t.naam || ''), geg = tsStammen((t.datasoorten || []).join(' '));
      var w = {};
      geg.forEach(function (x) { w[x] = 1; });
      naam.forEach(function (x) { w[x] = 3; });
      Object.keys(w).forEach(function (x) { df[x] = (df[x] || 0) + 1; });
      return { t: t, w: w };
    });
    tsIndex = { lijst: lijst, rijen: rijen, df: df, n: lijst.length };
    return tsIndex;
  }
  function tenderVoorstel(tekst) {
    var q = tsStammen(tekst);
    if (!q.length) return null;
    var I = tsBouw(), beste = null, tweede = 0;
    I.rijen.forEach(function (r, i) {
      var som = 0;
      q.forEach(function (x) {
        var gewicht = r.w[x], sleutel = x;
        if (!gewicht) {
          // samenstellingen: "schoonmaakwerk" past bij "schoonmaak"; telt minder dan een gelijk woord
          Object.keys(r.w).forEach(function (y) {
            if (y.length >= 5 && x.length >= 5 && (x.indexOf(y) === 0 || y.indexOf(x) === 0) && r.w[y] * 0.75 > gewicht) { gewicht = r.w[y] * 0.75; sleutel = y; }
          });
        }
        if (gewicht) som += gewicht * Math.log(1 + I.n / (I.df[sleutel] || 1));
      });
      if (som > 0 && (!beste || som > beste.som)) { if (beste) tweede = beste.som; beste = { t: r.t, som: som, i: i }; }
      else if (som > tweede) tweede = som;
    });
    if (!beste || beste.som < 5 || beste.som - tweede < 1) return null;
    return beste.t;
  }
  CS.tenderVoorstel = tenderVoorstel;
  function tenderVoorstelHtml(a) {
    var t = tenderVoorstel(a.richtlijnen || '');
    if (!t || t.id === a.tender) return '';
    return '<p class="veld__hulp">Misschien past een van deze soorten:</p><p><strong>' + esc(t.label || t.naam || t.id) + '</strong> ' +
      '<button type="button" class="knop knop--secundair knop--klein" data-tender-voorstel="' + esc(t.id) + '">Neem over</button></p>';
  }

  // Verfijning (V9): kenmerken bij de gekozen tendersoort.
  function kenmerkVink(kk, a) {
    var aan = Array.isArray(a.kenmerken) && a.kenmerken.indexOf(kk.id) >= 0;
    return '<label class="vinkje"><input type="checkbox" data-kenmerk="' + esc(kk.id) + '"' + (aan ? ' checked' : '') + '><span>' + esc(kk.label) + '</span></label>';
  }
  function kenmerkenHtml(a) {
    if (!a.tender || !CS.verfijningen || typeof CS.verfijningen.voor !== 'function') { return ''; }
    var v = a.tender === 'anders' ? { tender: [], groep: [], algemeen: CS.verfijningen.algemeen || [] } : CS.verfijningen.voor(a.tender);
    var open = v.tender.map(function (k) { return kenmerkVink(k, a); }).join('');
    var rest = v.groep.concat(v.algemeen).map(function (k) { return kenmerkVink(k, a); }).join('');
    var aanRest = v.groep.concat(v.algemeen).some(function (k) { return a.kenmerken && a.kenmerken.indexOf(k.id) >= 0; });
    if (!open && !rest) { return ''; }
    return '<fieldset class="keuzegroep"><legend class="keuzegroep__legenda">Wat hoort erbij?</legend>' + open +
      rest + '</fieldset>';
  }

  function zonderDiakrieten(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }
  function woorden(s) {
    return zonderDiakrieten(s).split(/[^a-z0-9]+/).filter(function (w) { return w.length >= 4; });
  }
  function voorstellen(tekst) {
    var inv = woorden(tekst), lijst = Array.isArray(CS.tendersoorten) ? CS.tendersoorten : [];
    if (!inv.length) return [];
    var uit = [];
    lijst.forEach(function (t, i) {
      var doel = woorden((t.label || t.naam || '') + ' ' + (t.groep || ''));
      var n = 0;
      inv.forEach(function (w) {
        if (doel.some(function (d) { return d.indexOf(w) >= 0 || w.indexOf(d) >= 0; })) n++;
      });
      if (n) uit.push({ t: t, n: n, i: i });
    });
    uit.sort(function (x, y) { return y.n - x.n || x.i - y.i; });
    return uit.slice(0, 3).map(function (x) { return x.t; });
  }
  function voorstellenHtml(tekst) {
    var v = voorstellen(tekst);
    if (!v.length) return '';
    return '<p class="veld__hulp">Misschien past een van deze soorten:</p>' + v.map(function (t) {
      return '<button type="button" class="knop knop--secundair" data-tender-voorstel="' + esc(t.id) + '">' + esc(t.label || t.naam || t.id) + '</button> ';
    }).join('');
  }

  var orgFilter = '';
  // Gemeenten staan bovenaan de lijst.
  function orgGroepen() {
    var g = ((CS.organisaties && CS.organisaties.groepen) || []).slice();
    var eerst = g.filter(function (x) { return x.id === 'gemeente'; });
    return eerst.concat(g.filter(function (x) { return x.id !== 'gemeente'; }));
  }
  function soortOpties() {
    var html = '<option value="">Alle organisaties</option>';
    orgGroepen().forEach(function (g) {
      html += '<option value="' + esc(g.id) + '"' + (orgFilter === g.id ? ' selected' : '') + '>' + esc(g.label) + '</option>';
    });
    return html;
  }

  function koppelCombobox(el, state, app) {
    var inv = el.querySelector('#aankoop-organisatie');
    var lijst = el.querySelector('#aankoop-organisatie-lijst');
    var knop = el.querySelector('#aankoop-organisatie-knop');
    var status = el.querySelector('#aankoop-organisatie-status');
    if (!inv || !lijst || !knop) return;
    var wrap = inv.parentNode && inv.parentNode.parentNode;
    var a = aankoopVan(state);
    var groepen = orgGroepen();
    var soortKeuze = el.querySelector('#aankoop-organisatie-soort');
    var index = [];
    groepen.forEach(function (g) {
      (g.namen || []).forEach(function (n) { index.push({ naam: n, nn: norm(n), g: g }); });
    });
    var zichtbaar = [];
    var open = false;
    var actief = -1;

    function zetOpen(o) {
      open = o;
      lijst.hidden = !o;
      lijst.style.display = o ? '' : 'none';
      inv.setAttribute('aria-expanded', o ? 'true' : 'false');
      knop.setAttribute('aria-expanded', o ? 'true' : 'false');
      if (!o) { actief = -1; inv.removeAttribute('aria-activedescendant'); }
    }

    function bouw(term) {
      var q = norm(term).trim();
      var woorden = q ? q.split(/\s+/) : [];
      var html = '', n = 0, totaal = 0, afgekapt = false;
      zichtbaar = [];
      var kand = [];
      groepen.forEach(function (g, gi) {
        if (orgFilter && g.id !== orgFilter) return;
        var voor = norm(g.voorvoegsel || '');
        var treffers = [], beste = 3;
        (g.namen || []).forEach(function (naam) {
          var gen = norm(naam), heeft = voor && gen.indexOf(voor) === 0;
          var vol = (voor && !heeft ? voor : '') + gen;
          var sc = 2;
          if (woorden.length) {
            var zonder = heeft ? gen.slice(voor.length) : gen;
            // elk zoekwoord moet een woord beginnen: "GGD" vindt geen woorden waar het toevallig in zit
            var starts = vol.split(/[^a-z0-9]+/);
            for (var w = 0; w < woorden.length; w++) {
              var raak = false;
              for (var x = 0; x < starts.length; x++) if (starts[x].indexOf(woorden[w]) === 0) { raak = true; break; }
              if (!raak) return;
            }
            var qs = woorden.join(' ');
            sc = (zonder === qs || gen === qs) ? 0 : ((zonder.indexOf(qs) === 0 || gen.indexOf(qs) === 0) ? 1 : 2);
          }
          if (sc < beste) beste = sc;
          treffers.push({ naam: naam, sc: sc });
        });
        if (!treffers.length) return;
        treffers.sort(function (x, y) { return x.sc - y.sc; });
        kand.push({ g: g, gi: gi, beste: beste, treffers: treffers });
      });
      if (woorden.length) kand.sort(function (x, y) { return x.beste - y.beste || x.gi - y.gi; });
      kand.forEach(function (k) {
        var g = k.g, treffers = k.treffers;
        totaal += treffers.length;
        if (n >= MAX_ORG) { afgekapt = true; return; }
        html += '<li role="presentation" class="zoeklijst__groep">' + esc(g.label) + '</li>';
        for (var i = 0; i < treffers.length; i++) {
          if (n >= MAX_ORG) { afgekapt = true; break; }
          zichtbaar.push({ naam: treffers[i].naam, g: g });
          html += '<li role="option" class="zoeklijst__optie" id="org-opt-' + n + '" data-i="' + n + '" aria-selected="false">' + esc(treffers[i].naam) + '</li>';
          n++;
        }
      });
      if (!n) {
        html = '<li role="presentation" class="zoeklijst__leeg">Niet in de lijst. Typ de naam van uw organisatie.</li>';
      } else if (afgekapt) {
        html += '<li role="presentation" class="zoeklijst__leeg">Er zijn nog meer organisaties. Typ een deel van de naam om te zoeken.</li>';
      }
      lijst.innerHTML = html;
      actief = -1;
      inv.removeAttribute('aria-activedescendant');
      if (status) status.textContent = n ? (meervoud(totaal, 'organisatie', 'organisaties') + ' gevonden.') : 'Niet in de lijst. Typ de naam van uw organisatie.';
    }

    function toon(term) { bouw(term); zetOpen(true); }
    if (soortKeuze) soortKeuze.addEventListener('change', function () { orgFilter = soortKeuze.value; toon(''); });

    function zetActief(i) {
      var oud = lijst.querySelector('.zoeklijst__optie--actief');
      if (oud) { oud.classList.remove('zoeklijst__optie--actief'); oud.setAttribute('aria-selected', 'false'); }
      actief = i;
      if (i < 0) { inv.removeAttribute('aria-activedescendant'); return; }
      var nw = lijst.querySelector('#org-opt-' + i);
      if (!nw) return;
      nw.classList.add('zoeklijst__optie--actief');
      nw.setAttribute('aria-selected', 'true');
      inv.setAttribute('aria-activedescendant', nw.id);
      if (nw.scrollIntoView) { try { nw.scrollIntoView({ block: 'nearest' }); } catch (e) { nw.scrollIntoView(); } }
    }

    function kies(i) {
      var o = zichtbaar[i];
      if (!o) return;
      inv.value = o.naam;
      a.organisatie = o.naam;
      a.organisatieGroep = o.g.id || '';
      a.bestuurslaag = o.g.bestuurslaag || '';
      zetOpen(false);
      bewaar(app);
    }

    function bijTypen() {
      var v = inv.value;
      a.organisatie = v;
      var nv = norm(v).trim(), gevonden = null;
      for (var i = 0; i < index.length; i++) if (index[i].nn === nv) { gevonden = index[i]; break; }
      a.organisatieGroep = gevonden ? (gevonden.g.id || '') : '';
      a.bestuurslaag = gevonden ? (gevonden.g.bestuurslaag || '') : '';
      toon(v);
      bewaar(app);
    }

    inv.addEventListener('input', bijTypen);
    inv.addEventListener('keydown', function (e) {
      var k = e.key;
      if (k === 'ArrowDown') {
        e.preventDefault();
        if (!open) { toon(''); zetActief(zichtbaar.length ? 0 : -1); return; }
        if (zichtbaar.length) zetActief(actief + 1 >= zichtbaar.length ? 0 : actief + 1);
      } else if (k === 'ArrowUp') {
        e.preventDefault();
        if (!open) { toon(''); zetActief(zichtbaar.length ? zichtbaar.length - 1 : -1); return; }
        if (zichtbaar.length) zetActief(actief <= 0 ? zichtbaar.length - 1 : actief - 1);
      } else if (k === 'Home' && open && zichtbaar.length) {
        e.preventDefault(); zetActief(0);
      } else if (k === 'End' && open && zichtbaar.length) {
        e.preventDefault(); zetActief(zichtbaar.length - 1);
      } else if (k === 'Enter') {
        if (open && actief >= 0) { e.preventDefault(); e.stopPropagation(); kies(actief); }
      } else if (k === 'Escape') {
        if (open) { e.preventDefault(); e.stopPropagation(); zetOpen(false); }
      }
    });
    lijst.addEventListener('mousedown', function (e) { e.preventDefault(); });
    lijst.addEventListener('click', function (e) {
      var li = e.target.closest ? e.target.closest('.zoeklijst__optie') : null;
      if (li) { kies(parseInt(li.getAttribute('data-i'), 10)); inv.focus(); }
    });
    knop.addEventListener('click', function () {
      if (open) { zetOpen(false); } else { toon(''); }
      inv.focus();
    });
    el.addEventListener('focusout', function (e) {
      if (!open) return;
      var naar = e.relatedTarget;
      if (naar && wrap && wrap.contains(naar)) return;
      zetOpen(false);
    });
  }

  CS.schermen.push({
    id: 'aankoop', volgorde: 1, titel: 'Voor wie en wat besteedt u uit?', kort: 'Uitbesteding',
    render: aankoopRender,
    koppel: function (el, state, app) {
      var a = aankoopVan(state);
      koppelCombobox(el, state, app);
      // Voorstel voor de tendersoort en aanbevelingen volgen de tekst (kort na het laatste toetsaanslag).
      var tekstTimer = null, docStatus = { bezig: false, fout: '', waarschuwingen: [] };
      function vulDocStatus() {
        var c = el.querySelector('#aankoop-document-status');
        if (!c) return;
        var h = '';
        if (docStatus.bezig) h += '<p class="toelichting">Bezig met lezen.</p>';
        if (docStatus.fout) h += '<div class="melding melding--fout" role="alert"><p>' + esc(docStatus.fout) + '</p></div>';
        if (docStatus.waarschuwingen.length) h += '<div class="melding melding--waarschuwing"><ul class="lijst">' + docStatus.waarschuwingen.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
        c.innerHTML = h;
      }
      function volgTekst(direct) {
        clearTimeout(tekstTimer);
        function doe() {
          var v = el.querySelector('#aankoop-tender-voorstel'), ab = el.querySelector('#aanbevelingen-woorden');
          if (v) v.innerHTML = tenderVoorstelHtml(a);
          if (ab) ab.innerHTML = aanbevelingenHtml(a.richtlijnen, a.tender);
          herleid(state);
        }
        if (direct) doe(); else tekstTimer = setTimeout(doe, 300);
      }
      volgTekst(true);
      el.addEventListener('input', function (e) {
        if (e.target && e.target.id === 'fq-wm_bron' && state.zelf && state.zelf.via === 'formule' && CS.formuleUi) { CS.formuleUi.verwerk(e, el, state, app); return; }
        if (e.target && e.target.id === 'aankoop-naam') { a.naam = e.target.value; bewaar(app); }
        if (e.target && e.target.id === 'aankoop-richtlijnen') { a.richtlijnen = e.target.value; bewaar(app); volgTekst(false); }
        if (e.target && e.target.id === 'aankoop-anders') {
          a.tenderAnders = e.target.value; a.naam = e.target.value; bewaar(app);
          var vb = el.querySelector('#aankoop-anders-voorstellen');
          if (vb) vb.innerHTML = voorstellenHtml(e.target.value) + tenderSpellingHtml(e.target.value);
        }
      });
      el.addEventListener('click', function (e) {
        var ab = e.target && e.target.closest ? e.target.closest('[data-aanbeveling]') : null;
        if (ab) {
          var vak = el.querySelector('#aankoop-richtlijnen');
          if (!vak) return;
          var cur = vak.value || '';
          vak.value = (cur && !/[\s]$/.test(cur) ? cur + ', ' : cur) + ab.getAttribute('data-aanbeveling');
          a.richtlijnen = vak.value; bewaar(app); volgTekst(true);
          vak.focus();
          return;
        }
        var b = e.target && e.target.closest ? e.target.closest('[data-tender-voorstel]') : null;
        var sel = el.querySelector('#aankoop-tender');
        if (!b || !sel) return;
        sel.value = b.getAttribute('data-tender-voorstel');
        sel.dispatchEvent(new Event('change', { bubbles: true }));
      });
      el.addEventListener('change', function (e) {
        if (e.target && e.target.id === 'aankoop-document') {
          var file = e.target.files && e.target.files[0], DI = CS.documentinvoer;
          if (!file) return;
          docStatus = { bezig: true, fout: '', waarschuwingen: [] }; vulDocStatus();
          var lees;
          try { lees = DI ? DI.leesDocument(file) : Promise.reject(new Error('Documenten lezen is nu niet beschikbaar.')); } catch (x) { lees = Promise.reject(x); }
          Promise.resolve(lees).then(function (doc) {
            var vak = el.querySelector('#aankoop-richtlijnen'), nu = (vak ? vak.value : a.richtlijnen) || '';
            var tekst = String(doc.tekst || '');
            a.richtlijnen = (nu.trim() ? nu.replace(/\s+$/, '') + '\n\n' + tekst : tekst).slice(0, 40000);
            if (vak) vak.value = a.richtlijnen;
            docStatus = { bezig: false, fout: '', waarschuwingen: doc.waarschuwingen || [] }; vulDocStatus();
            bewaar(app); volgTekst(true);
          }).catch(function (x) {
            docStatus = { bezig: false, fout: (x && x.message) || 'Dit document kon niet worden gelezen.', waarschuwingen: [] }; vulDocStatus();
          });
          try { e.target.value = ''; } catch (x2) { /* ok */ }
          return;
        }
        var ing = e.target && e.target.getAttribute ? e.target.getAttribute('data-ingang') : null;
        if (ing) {
          state.ingang = ing === 'gegevens' ? 'gegevens' : 'zelf'; zelfVan(state);
          state.zelf.via = ing === 'formule' ? 'formule' : '';
          if (ing === 'formule') { state.zelf.niveau = ''; }
          bewaar(app); herteken(app); return;
        }
        if (state.ingang === 'zelf' && state.zelf && state.zelf.via === 'formule' && CS.formuleUi && CS.formuleUi.verwerk(e, el, state, app)) return;
        if (e.target && /^zelf-(niveau|scope|omvang)$/.test(e.target.id || '')) { zelfVan(state)[e.target.id.slice(5)] = e.target.value; bewaar(app); return; }
        if (e.target && e.target.id === 'aankoop-tender') {
          a.tender = e.target.value;
          var opt = e.target.options[e.target.selectedIndex];
          var av = el.querySelector('#aankoop-anders-veld');
          if (av) { av.hidden = a.tender !== 'anders'; av.style.display = a.tender === 'anders' ? '' : 'none'; }
          if (a.tender === 'anders') a.naam = a.tenderAnders || '';
          else a.naam = a.tender && opt ? opt.textContent : '';
          a.kenmerken = [];
          volgTekst(true);
          var kv = el.querySelector('#aankoop-kenmerken');
          if (kv) {
            kv.innerHTML = kenmerkenHtml(a);
            var km = el.querySelector('#aankoop-meer');
            if (km) { km.hidden = !kv.innerHTML; km.style.display = kv.innerHTML ? '' : 'none'; }
          }
          bewaar(app);
        }
        if (e.target && e.target.getAttribute && e.target.getAttribute('data-kenmerk')) {
          var kid = e.target.getAttribute('data-kenmerk');
          var lijst = (Array.isArray(a.kenmerken) ? a.kenmerken : []).filter(function (x) { return x !== kid; });
          if (e.target.checked) lijst.push(kid);
          a.kenmerken = lijst;
          bewaar(app);
        }
      });
    },
    valideer: function (state) {
      var a = aankoopVan(state), f = [];
      if (!a.organisatie.trim()) f.push({ veldId: 'aankoop-organisatie', tekst: 'Kies uw organisatie of typ de naam.' });
      if (Array.isArray(CS.tendersoorten) && CS.tendersoorten.length && !a.tender) f.push({ veldId: 'aankoop-tender', tekst: 'Kies waarvoor de tender is.' });
      if (a.tender === 'anders' && !(a.tenderAnders || '').trim()) f.push({ veldId: 'aankoop-anders', tekst: 'Vul in wat het onderwerp is.' });
      if (state.ingang === 'zelf') {
        var z = zelfVan(state);
        if (z.via === 'formule' && CS.formuleUi) CS.formuleUi.fouten(state).forEach(function (x) { f.push(x); });
        else if (CS.selectie.niveauVan(z.niveau) == null) f.push({ veldId: 'zelf-niveau', tekst: 'Kies het SEAL-niveau of het profiel.' });
        if (!z.scope) f.push({ veldId: 'zelf-scope', tekst: 'Kies de scope.' });
      }
      return f;
    }
  });

  /* ================================================================== */
  /* Scherm 2: aanleveren                                                */
  /* ================================================================== */
  var ui = { lezen: false, fout: '', zoek: '', open: {}, token: 0, herkendOpen: false, geheugenMelding: '', modus: '', docBezig: false, docFout: '', docWaarschuwingen: [] };
  var MAX_ZOEK = 200, MAX_CHIPS = 60, MAX_VOORBEELD = 200;

  var Q_STANDAARD = 'SELECT table_name, column_name FROM information_schema.columns ORDER BY 1, 2;';
  var Q_ORACLE = 'SELECT table_name, column_name FROM ALL_TAB_COLUMNS ORDER BY 1, 2;';
  var Q_DB2 = 'SELECT TABNAME, COLNAME FROM SYSCAT.COLUMNS WHERE TABSCHEMA NOT LIKE \'SYS%\' ORDER BY 1, 2;';
  var Q_AS400 = 'SELECT TABLE_NAME, COLUMN_NAME FROM QSYS2.SYSCOLUMNS WHERE TABLE_SCHEMA = \'BIBLIOTHEEK\' ORDER BY 1, 2;';
  var Q_INFORMIX = 'SELECT t.tabname, c.colname FROM systables t JOIN syscolumns c ON c.tabid = t.tabid WHERE t.tabid > 99 ORDER BY 1, 2;';
  var Q_SYBASE = 'SELECT o.name, c.name FROM sysobjects o JOIN syscolumns c ON c.id = o.id WHERE o.type = \'U\' ORDER BY 1, 2;';
  var Q_PROGRESS = 'SELECT tbl, col FROM sysprogress.syscolumns ORDER BY 1, 2;';
  var BEHEERDER = 'Vraag uw beheerder om een lijst met veldnamen.';
  var PLAKKEN = 'Plak de namen hieronder.';
  var GROEPEN = ['Bestanden', 'Cloud', 'Databases', 'Oude systemen', 'Applicaties', 'Niet digitaal', 'Ik weet het niet'];
  var PLAK_STAP = 'Ga terug naar deze pagina, klik in het vak hieronder en druk op Ctrl en V.';
  var KOPIEER_STAP = 'Het resultaat staat nu onderaan in een tabel. Klik in de tabel, druk op Ctrl en A om alles te selecteren en daarna op Ctrl en C om te kopiëren.';
  var PROGRAMMA_STAPPEN = {
    ssms: ['Klik linksonder op het Startmenu van Windows.', 'Typ: SQL Server Management Studio.', 'Klik op het programma met die naam.', 'Er verschijnt een venster om verbinding te maken. De gegevens staan meestal al ingevuld. Zo niet, vraag ze aan uw beheerder.', 'Klik op Verbinden.', 'Klik linksboven op Nieuwe query. Er opent een leeg venster.', 'Plak hier de tekst van de query. Gebruik Ctrl en V.', 'Druk op F5, of klik op de knop Uitvoeren.', KOPIEER_STAP, PLAK_STAP],
    azure: ['Ga naar portal.azure.com en meld u aan met uw werkaccount.', 'Typ bovenin in het zoekvak: SQL-databases en klik op het resultaat.', 'Klik op de naam van uw database.', 'Klik links in het menu op Query-editor.', 'Meld u aan als het programma daarom vraagt. Lukt dat niet, vraag het aan uw beheerder.', 'Plak de tekst van de query in het grote vak. Gebruik Ctrl en V.', 'Klik op de knop Uitvoeren.', 'Selecteer het resultaat onderaan met uw muis en kopieer het met Ctrl en C.', PLAK_STAP],
    aws: ['Ga naar console.aws.amazon.com en meld u aan.', 'Typ bovenin in het zoekvak: RDS en klik op het resultaat.', 'Zoek de Query editor in het menu en kies uw database. Vraag het uw beheerder als u niet weet welke dat is.', 'Plak de tekst van de query in het grote vak. Gebruik Ctrl en V.', 'Klik op de knop Uitvoeren of Run.', 'Selecteer het resultaat met uw muis en kopieer het met Ctrl en C.', PLAK_STAP],
    gcp: ['Ga naar console.cloud.google.com en meld u aan.', 'Typ bovenin in het zoekvak: BigQuery en klik op het resultaat.', 'Klik op de knop om een nieuwe query te maken.', 'Plak de tekst van de query in het grote vak. Gebruik Ctrl en V.', 'Klik op de knop Uitvoeren of Run.', 'Selecteer het resultaat onderaan met uw muis en kopieer het met Ctrl en C.', PLAK_STAP],
    oracle: ['Klik linksonder op het Startmenu van Windows.', 'Typ: SQL Developer.', 'Klik op het programma met die naam.', 'Links ziet u een lijst met verbindingen. Dubbelklik op de verbinding van uw organisatie. Staat die er niet, vraag de gegevens aan uw beheerder.', 'Er opent een leeg venster. Plak daar de tekst van de query. Gebruik Ctrl en V.', 'Druk op Ctrl en Enter, of klik op de groene driehoek.', KOPIEER_STAP, PLAK_STAP],
    oraclecloud: ['Meld u aan bij Oracle Cloud met uw werkaccount.', 'Open uw database en kies SQL Worksheet. Lukt dat niet, vraag het uw beheerder.', 'Plak de tekst van de query in het grote vak. Gebruik Ctrl en V.', 'Klik op de knop Uitvoeren of Run.', 'Selecteer het resultaat met uw muis en kopieer het met Ctrl en C.', PLAK_STAP],
    dbeaver: ['Klik linksonder op het Startmenu van Windows.', 'Typ de naam van het programma dat uw organisatie gebruikt, bijvoorbeeld DBeaver, pgAdmin of MySQL Workbench. Weet u dat niet, vraag het aan uw beheerder.', 'Klik op het programma.', 'Dubbelklik links op de verbinding met uw database. De gegevens staan meestal al ingevuld. Zo niet, vraag ze aan uw beheerder.', 'Open een nieuw, leeg queryvenster. Zoek in het menu naar Nieuwe query, SQL-editor of Query Tool.', 'Plak hier de tekst van de query. Gebruik Ctrl en V.', 'Klik op de knop met de driehoek om uit te voeren. Of druk op Ctrl en Enter.', KOPIEER_STAP, PLAK_STAP]
  };
  var PROGRAMMA_VAN = { azure: 'azure', aws: 'aws', gcp: 'gcp', oraclecloud: 'oraclecloud', eigen: 'dbeaver', sqlserver: 'ssms', oracle: 'oracle', postgres: 'dbeaver', db2: 'dbeaver', informix: 'dbeaver', sybase: 'dbeaver', openedge: 'dbeaver', as400: 'dbeaver', oracleforms: 'oracle' };

  function programmaHtml(bron) {
    var sleutel = PROGRAMMA_VAN[bron.id];
    if (!sleutel || !(bron.queries || []).length) return '';
    var lijst = PROGRAMMA_STAPPEN[sleutel].map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('');
    return '<details class="uitklap"><summary>Hoe open ik het programma?</summary><ol class="lijst">' + lijst + '</ol></details>' +
      '<details class="uitklap"><summary>Geen toegang? Vraag het uw beheerder</summary>' +
      '<p>Kopieer dit bericht en stuur het naar uw beheerder.</p>' +
      '<pre class="bron__code" tabindex="0" style="white-space:pre-wrap"><code>' + esc(beheerderBericht(bron)) + '</code></pre>' +
      '<button type="button" class="knop knop--secundair knop--klein" data-kopieer-bericht="1">Kopieer</button>' +
      '<p class="toelichting" id="bron-bericht-status" role="status"></p></details>';
  }

  function beheerderBericht(bron) {
    var t = 'Beste beheerder,\n\nIk wil weten welke kolommen (velden) er in onze database zitten. Ik heb alleen de namen van de kolommen nodig. Ik heb geen gegevens uit de database nodig.\n\nKunt u deze query uitvoeren en het resultaat naar mij sturen? De query geeft alleen namen van tabellen en kolommen terug.\n\n';
    (bron.queries || []).forEach(function (q) { t += (bron.queries.length > 1 ? q.label + ':\n' : '') + q.tekst + '\n\n'; });
    return t + 'Alvast bedankt.';
  }

  var BRONNEN = [
    { id: 'computer', groep: 'Bestanden', titel: 'Excel of CSV op uw computer', sub: '',
      stappen: [] },
    { id: 'xls', groep: 'Bestanden', titel: 'Oud Excel-bestand (.xls)', sub: '',
      stappen: ['Open het bestand in Excel.', 'Kies Opslaan als en kies Excel-werkmap (.xlsx). Of kopieer de bovenste rij.', 'Kies het bestand hieronder of plak de rij.'] },
    { id: 'access', groep: 'Bestanden', titel: 'Access (.mdb of .accdb)', sub: '',
      stappen: ['Open het bestand in Access en open de tabel.', 'Kies Externe gegevens, dan Exporteren, dan Excel.', 'Kies het geëxporteerde bestand hieronder. Of plak de kolomnamen.'] },
    { id: 'dbf', groep: 'Bestanden', titel: 'dBase of FoxPro (.dbf)', sub: '',
      stappen: ['Open het .dbf-bestand in Excel of Access.', 'Sla het op als CSV of Excel. Lukt dat niet? Kopieer dan de veldnamen uit de eerste rij.', 'Kies het bestand hieronder of plak de namen.'] },
    { id: 'tekstbestand', groep: 'Bestanden', titel: 'Tekstbestand of vaste-breedtebestand', sub: '.txt, .dat',
      stappen: ['Open het bestand in Kladblok.', 'Staan bovenaan kolomnamen? Kopieer die regel. Zo niet, vraag uw beheerder om de veldbeschrijving.', PLAKKEN] },
    { id: 'xmljson', groep: 'Bestanden', titel: 'XML of JSON', sub: '',
      stappen: ['Open het bestand in Kladblok of uw browser.', 'Kopieer de namen van de velden van één regel of record.', PLAKKEN] },
    { id: 'netwerkschijf', groep: 'Bestanden', titel: 'Netwerkschijf of gedeelde map', sub: '',
      stappen: ['Open de map in Verkenner.', 'Open het bestand. Sla het zo nodig op als Excel of CSV.', 'Kies het bestand hieronder. Of kopieer de bovenste rij en plak die.'] },

    { id: 'sharepoint', groep: 'Cloud', titel: 'SharePoint, OneDrive of Teams', sub: '',
      link: { url: 'https://www.office.com', tekst: 'www.office.com' },
      stappen: ['Open het bestand via Office.', 'Download het bestand en kies het hieronder. Of selecteer de bovenste rij en kopieer die.'] },
    { id: 'azure', groep: 'Cloud', titel: 'Microsoft Azure', sub: 'SQL, Storage',
      link: { url: 'https://portal.azure.com', tekst: 'portal.azure.com' },
      stappen: ['Open uw SQL-database in de portal en kies Query editor.', 'Plak de query en voer hem uit.', 'Kopieer het resultaat en plak het hieronder.', 'Bij Storage kopieert u de bovenste rij van het bestand.'],
      queries: [{ label: 'Query', tekst: Q_STANDAARD }] },
    { id: 'aws', groep: 'Cloud', titel: 'Amazon Web Services', sub: 'RDS, S3',
      link: { url: 'https://console.aws.amazon.com', tekst: 'console.aws.amazon.com' },
      stappen: ['Open RDS en kies de Query editor.', 'Plak de query en voer hem uit.', 'Kopieer het resultaat en plak het hieronder.', 'Bij S3 downloadt u het bestand en kiest u het hieronder.'],
      queries: [{ label: 'Query', tekst: Q_STANDAARD }] },
    { id: 'gcp', groep: 'Cloud', titel: 'Google Cloud', sub: '',
      link: { url: 'https://console.cloud.google.com', tekst: 'console.cloud.google.com' },
      stappen: ['Open BigQuery of Cloud SQL en maak een query.', 'Plak de query en voer hem uit.', 'Kopieer het resultaat en plak het hieronder.'],
      queries: [{ label: 'Query', tekst: Q_STANDAARD }] },
    { id: 'gworkspace', groep: 'Cloud', titel: 'Google Workspace', sub: 'Sheets, Drive',
      stappen: ['Open het bestand in Google Sheets.', 'Kies Bestand, dan Downloaden, dan Microsoft Excel of CSV.', 'Kies het bestand hieronder. Of kopieer de bovenste rij en plak die.'] },
    { id: 'oraclecloud', groep: 'Cloud', titel: 'Oracle Cloud', sub: '',
      stappen: ['Open uw database in Oracle Cloud en kies SQL Worksheet.', 'Plak de query en voer hem uit.', 'Kopieer het resultaat en plak het hieronder.'],
      queries: [{ label: 'Query voor Oracle', tekst: Q_ORACLE }] },
    { id: 'eucloud', groep: 'Cloud', titel: 'Europese cloud', sub: 'bijvoorbeeld OVHcloud, Scaleway, STACKIT',
      stappen: ['Open uw database of bestandsopslag in het portaal van uw aanbieder.', 'Heeft u een database? Gebruik de query van het type database (bijvoorbeeld PostgreSQL) hieronder bij Databases. Anders downloadt u het bestand.', 'Kies het bestand hieronder of plak de namen.'] },

    { id: 'eigen', groep: 'Databases', titel: 'Database op eigen servers', sub: 'SQL Server, Oracle, PostgreSQL, MySQL',
      stappen: ['Open uw databasetool, bijvoorbeeld SSMS of DBeaver.', 'Voer de query uit. Gebruikt u Oracle? Neem dan de Oracle-query.', 'Kopieer het resultaat en plak het hieronder.'],
      queries: [{ label: 'Query', tekst: Q_STANDAARD }, { label: 'Query voor Oracle', tekst: Q_ORACLE }] },
    { id: 'sqlserver', groep: 'Databases', titel: 'Microsoft SQL Server', sub: '',
      stappen: ['Open SSMS en maak verbinding met uw database.', 'Plak de query en voer hem uit.', 'Kopieer het resultaat en plak het hieronder.'],
      queries: [{ label: 'Query', tekst: Q_STANDAARD }] },
    { id: 'oracle', groep: 'Databases', titel: 'Oracle', sub: '',
      stappen: ['Open SQL Developer of een andere databasetool.', 'Plak de query en voer hem uit.', 'Kopieer het resultaat en plak het hieronder.'],
      queries: [{ label: 'Query voor Oracle', tekst: Q_ORACLE }] },
    { id: 'postgres', groep: 'Databases', titel: 'PostgreSQL, MySQL of MariaDB', sub: '',
      stappen: ['Open DBeaver of een andere databasetool.', 'Plak de query en voer hem uit.', 'Kopieer het resultaat en plak het hieronder.'],
      queries: [{ label: 'Query', tekst: Q_STANDAARD }] },
    { id: 'db2', groep: 'Databases', titel: 'IBM Db2', sub: '',
      stappen: ['Open uw databasetool, bijvoorbeeld DBeaver of Db2 Command Line.', 'Plak de query en voer hem uit.', 'Kopieer het resultaat en plak het hieronder.'],
      queries: [{ label: 'Query', tekst: Q_DB2 }] },
    { id: 'informix', groep: 'Databases', titel: 'Informix', sub: '',
      stappen: ['Open uw databasetool, bijvoorbeeld DBeaver of dbaccess.', 'Plak de query en voer hem uit.', 'Kopieer het resultaat en plak het hieronder.'],
      queries: [{ label: 'Query', tekst: Q_INFORMIX }] },
    { id: 'sybase', groep: 'Databases', titel: 'Sybase', sub: 'ASE',
      stappen: ['Open uw databasetool, bijvoorbeeld DBeaver of isql.', 'Plak de query en voer hem uit.', 'Kopieer het resultaat en plak het hieronder.'],
      queries: [{ label: 'Query', tekst: Q_SYBASE }] },
    { id: 'openedge', groep: 'Databases', titel: 'Progress OpenEdge', sub: '',
      stappen: ['Open een SQL-tool die verbinding maakt met OpenEdge.', 'Plak de query en voer hem uit.', 'Lukt dit niet? ' + BEHEERDER, 'Kopieer het resultaat en plak het hieronder.'],
      queries: [{ label: 'Query', tekst: Q_PROGRESS }] },
    { id: 'filemaker', groep: 'Databases', titel: 'FileMaker', sub: '',
      stappen: ['Open het bestand in FileMaker en ga naar de tabel.', 'Kies Bestand, dan Records exporteren, en sla op als Excel of CSV.', 'Kies het bestand hieronder. Of ' + BEHEERDER.charAt(0).toLowerCase() + BEHEERDER.slice(1)] },

    { id: 'mainframe', groep: 'Oude systemen', titel: 'Mainframe of COBOL', sub: '',
      stappen: [BEHEERDER, 'Vraag om de veldnamen uit de COBOL-copybook of de recordbeschrijving.', 'Plak de namen hieronder.'] },
    { id: 'as400', groep: 'Oude systemen', titel: 'IBM AS/400 (IBM i)', sub: '',
      stappen: ['Open een SQL-tool die verbinding maakt met de AS/400.', 'Vervang BIBLIOTHEEK in de query door de naam van uw bibliotheek.', 'Voer de query uit, kopieer het resultaat en plak het hieronder.', 'Lukt dit niet? ' + BEHEERDER],
      queries: [{ label: 'Query', tekst: Q_AS400 }] },
    { id: 'notes', groep: 'Oude systemen', titel: 'Lotus Notes of Domino', sub: '',
      stappen: [BEHEERDER, 'Vraag om de veldnamen van het formulier of de weergave. Of exporteer de weergave naar een CSV-bestand.', 'Kies het bestand hieronder of plak de namen.'] },
    { id: 'oracleforms', groep: 'Oude systemen', titel: 'Oracle Forms', sub: '',
      stappen: ['De gegevens staan in een Oracle-database. Open SQL Developer of een andere databasetool.', 'Plak de query en voer hem uit.', 'Kopieer het resultaat en plak het hieronder.'],
      queries: [{ label: 'Query voor Oracle', tekst: Q_ORACLE }] },
    { id: 'maatwerk', groep: 'Oude systemen', titel: 'Maatwerk zonder export', sub: '',
      stappen: ['Open het scherm of rapport waarin de gegevens staan.', 'Schrijf de namen van de velden over, of maak er een schermafdruk van. ' + BEHEERDER, PLAKKEN] },

    { id: 'leverancier', groep: 'Applicaties', titel: 'Een applicatie van een leverancier', sub: 'zaaksysteem, HR, financieel',
      stappen: ['Zoek in de applicatie de functie Exporteren of Rapportage.', 'Exporteer naar Excel of CSV.', 'Kies het bestand hieronder. Of kopieer de bovenste rij en plak die.'] },
    { id: 'zaaksysteem', groep: 'Applicaties', titel: 'Zaaksysteem of documentbeheer (DMS)', sub: '',
      stappen: ['Zoek in het systeem de functie Exporteren, Overzicht of Rapportage.', 'Exporteer naar Excel of CSV. Of ' + BEHEERDER.charAt(0).toLowerCase() + BEHEERDER.slice(1), 'Kies het bestand hieronder of plak de kolomnamen.'] },
    { id: 'email', groep: 'Applicaties', titel: 'E-mail', sub: 'Outlook, Exchange',
      stappen: ['Welke gegevens van de e-mail heeft u nodig? Bijvoorbeeld afzender, onderwerp en datum.', 'Typ of plak die namen hieronder. Of exporteer de map vanuit Outlook naar CSV en kies het bestand.'] },

    { id: 'papier', groep: 'Niet digitaal', titel: 'Papier', sub: 'dossiers, formulieren',
      stappen: ['Pak een voorbeeld van het formulier of de lijst.', 'Typ de koppen of velden over, één per regel.', PLAKKEN] },
    { id: 'microfiche', groep: 'Niet digitaal', titel: 'Microfiche', sub: '',
      stappen: ['Pak een voorbeeld van een fiche of de index erbij.', 'Typ de koppen of velden over, één per regel.', PLAKKEN] },
    { id: 'tapes', groep: 'Niet digitaal', titel: 'Back-uptapes', sub: '',
      stappen: [BEHEERDER, 'Vraag ook uit welk systeem de tapes komen en om de recordbeschrijving.', 'Plak de namen hieronder.'] },

    { id: 'zelf', groep: 'Ik weet het niet', titel: 'Ik weet het niet', sub: 'Zelf aanklikken (catalogus)', stappen: [] }
  ];
  function bronVan(state) {
    if (!state.bron) {
      if (state.aanlevering === 'kiezen') state.bron = 'zelf';
      else if (state.aanlevering === 'bestand') state.bron = 'computer';
    }
    for (var i = 0; i < BRONNEN.length; i++) if (BRONNEN[i].id === state.bron) return BRONNEN[i];
    return null;
  }

  function voorbeeldHtml(bladen) {
    var uit = (bladen || []).map(function (bl) {
      var namen = (bl.kolommen || []).filter(function (n) { return n !== null && n !== undefined && String(n).trim(); });
      if (!namen.length) return '';
      var zicht = namen.slice(0, MAX_VOORBEELD);
      var th = zicht.map(function (n) { return '<th scope="col">' + esc(n) + '</th>'; }).join('');
      var td = zicht.map(function () { return '<td>&hellip;</td>'; }).join('');
      return '<div class="kolomvoorbeeld"><p class="kolomvoorbeeld__kop">' + esc(bl.naam || 'Blad') + ': ' + meervoud(namen.length, 'kolom', 'kolommen') + '</p>' +
        '<div class="kolomvoorbeeld__scroll" role="region" tabindex="0" aria-label="Kolomkoppen van ' + esc(bl.naam || 'blad') + '">' +
        '<table class="kolomvoorbeeld__tabel"><thead><tr>' + th + '</tr></thead><tbody><tr>' + td + '</tr></tbody></table></div>' +
        '' + '</div>';
    }).join('');
    return uit;
  }

  function bestandHtml(state) {
    var b = state.bestand;
    var melding = '';
    if (ui.lezen) {
      return '';
    }
    if (ui.fout) {
      melding = '<div class="melding melding--fout" role="alert"><p>' + esc(ui.fout) + '</p></div>';
    }
    if (b && b.bladen && b.soort !== 'handmatig') {
      var w = (b.waarschuwingen || []).length
        ? '<div class="melding melding--waarschuwing"><ul class="lijst">' +
          b.waarschuwingen.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>' : '';
      var leeg = b.bladen.filter(function (bl) { return !(bl.kolommen || []).length; }).map(function (bl) {
        return '<li>Blad &quot;' + esc(bl.naam) + '&quot;: geen kolomkoppen gevonden</li>';
      }).join('');
      return melding + '<div class="bestandskaart"><p class="bestandskaart__naam">' + esc(b.bestandsnaam) + '</p>' +
        (leeg ? '<ul class="lijst">' + leeg + '</ul>' : '') + w +
        '<div class="rij"><button type="button" class="knop knop--secundair knop--klein" data-actie="kies" id="aanleveren-bestand-knop">Ander bestand kiezen</button>' +
        '<button type="button" class="knop knop--link knop--klein" data-actie="wis-bestand">Bestand niet gebruiken</button></div></div>' +
        voorbeeldHtml(b.bladen);
    }
    return melding + '<div class="uploadvak" data-vak="1">' +
      '<p class="uploadvak__tekst">Sleep uw Excel- of CSV-bestand hierheen.</p>' +
      '<button type="button" class="knop knop--secundair" id="aanleveren-bestand-knop" data-actie="kies">Kies een bestand</button>' +
      '</div>';
  }

  function plakVoorbeeldHtml(state) {
    var bl = plakBladen(state.plakTekst), alle = [];
    bl.forEach(function (b) { alle = alle.concat(b.kolommen || []); });
    var waarden = alle.filter(function (n) { return /^[\d\s.,:\/\-]+$/.test(n); }).length;
    var w = waarden && waarden * 2 >= alle.length
      ? '<div class="melding melding--waarschuwing"><p>Dit lijken waarden, geen kolomnamen. Plak de bovenste rij met de namen.</p></div>' : '';
    return w + voorbeeldHtml(bl);
  }

  function chipsHtml(state) {
    var ids = keuzeLijst(state), c = catalogus();
    if (!ids.length) return '';
    var chips = ids.slice(0, MAX_CHIPS).map(function (id) {
      var it = c.perId[id];
      var l = it ? it.label : id;
      return '<li class="chip"><span>' + esc(l) + '</span><button type="button" class="chip__weg" data-weg="' + esc(id) +
        '" aria-label="Verwijder ' + esc(l) + '">&times;</button></li>';
    }).join('');
    var rest = '';
    return '<ul class="gekozen">' + chips + '</ul>' + rest +
      '<button type="button" class="knop knop--link knop--klein" data-actie="alles-wissen">Alles wissen</button>';
  }

  function itemsHtml(items, set, metDomein) {
    var dl = {};
    if (metDomein) domeinen().forEach(function (d) { dl[d.id] = d.label; });
    return items.map(function (it) {
      return '<label class="vinkje"><input type="checkbox" data-item="' + esc(it.id) + '"' + (set[it.id] ? ' checked' : '') + '>' +
        '<span>' + esc(it.label) + (metDomein && dl[it.domein] ? ' <span class="toelichting">(' + esc(dl[it.domein]) + ')</span>' : '') + '</span></label>';
    }).join('');
  }

  function keuzeSet(state) {
    var s = {};
    keuzeLijst(state).forEach(function (id) { s[id] = true; });
    return s;
  }

  function domeinHtml(d, state, set) {
    var c = catalogus();
    var items = c.perDomein[d.id] || [];
    if (!items.length) return '';
    var open = !!ui.open[d.id];
    var gekozen = 0;
    items.forEach(function (it) { if (set[it.id]) gekozen++; });
    return '<details class="catalogus__domein" data-domein="' + esc(d.id) + '"' + (open ? ' open' : '') + '>' +
      '<summary>' + esc(d.label) + ' <span class="toelichting" data-domein-teller="' + esc(d.id) + '">' +
      (gekozen ? gekozen + ' van ' + items.length + ' gekozen' : items.length + ' gegevens') + '</span></summary>' +
      '<div class="rij"><button type="button" class="knop knop--secundair knop--klein" data-actie="domein-alles" data-domein="' + esc(d.id) + '">Alles kiezen</button>' +
      '<button type="button" class="knop knop--secundair knop--klein" data-actie="domein-niets" data-domein="' + esc(d.id) + '">Niets kiezen</button></div>' +
      '<div class="catalogus__items" data-items="' + esc(d.id) + '">' + (open ? itemsHtml(items, set, false) : '') + '</div></details>';
  }

  function resultaatHtml(state) {
    var set = keuzeSet(state), c = catalogus();
    var q = norm(ui.zoek).trim();
    if (q) {
      var woorden = q.split(/\s+/), treffers = [], meer = false;
      for (var i = 0; i < c.items.length; i++) {
        var z = c.zoek[c.items[i].id], ok = true;
        for (var w = 0; w < woorden.length; w++) if (z.indexOf(woorden[w]) < 0) { ok = false; break; }
        if (ok) {
          if (treffers.length >= MAX_ZOEK) { meer = true; break; }
          treffers.push(c.items[i]);
        }
      }
      if (!treffers.length) return '';
      return '<div class="catalogus__items">' + itemsHtml(treffers, set, true) + '</div>';
    }
    if (!c.items.length) return '';
    var laag = aankoopVan(state).bestuurslaag;
    var ds = domeinen(), eigen, ander = [];
    if (laag === 'gemeente' || laag === 'rijk') {
      eigen = ds.filter(function (d) { return d.bestuurslaag === laag; })
        .concat(ds.filter(function (d) { return d.bestuurslaag === 'algemeen'; }));
      ander = ds.filter(function (d) { return d.bestuurslaag !== laag && d.bestuurslaag !== 'algemeen'; });
    } else {
      eigen = ds;
    }
    var html = eigen.map(function (d) { return domeinHtml(d, state, set); }).join('');
    var anderHtml = ander.map(function (d) { return domeinHtml(d, state, set); }).join('');
    if (anderHtml) {
      html += '<details class="uitklap"><summary>Gegevens van andere overheden</summary>' + anderHtml + '</details>';
    }
    return html;
  }

  function samenvattingHtml(state) {
    var n = (state.kolommen || []).length;
    return n ? 'Tot nu toe: ' + meervoud(n, 'gegeven', 'gegevens') + '.' : 'Tot nu toe: nog geen gegevens.';
  }

  function geheugenHtml(state) {
    if (!CS.geheugen) return '';
    var org = aankoopVan(state).organisatie.trim();
    var l = org ? CS.geheugen.lijst(org) : [];
    if (!l.length) return '';
    var items = l.map(function (u, i) {
      var n = (u.kolommen || []).length;
      return '<li><span><strong>' + esc(u.naam) + '</strong> <span class="toelichting">' + (u.datum ? esc(u.datum) + ', ' : '') + meervoud(n, 'kolom', 'kolommen') + '</span></span> ' +
        '<button type="button" class="knop knop--secundair knop--klein" data-hergebruik="' + i + '">Gebruik opnieuw</button></li>';
    }).join('');
    return '<details class="uitklap bron__geheugen"><summary>Eerder gebruikt door uw organisatie</summary><ul class="bron__eerder">' + items + '</ul></details>';
  }

  function modusVan(state, bron) {
    if (ui.modus === 'catalogus' || bron.id === 'zelf') return 'catalogus';
    return 'bestand';   // plakken staat bij "Beschrijven, plakken of Word/PDF uploaden"

  }

  function bronPaneelHtml(state, bron) {
    var modus = modusVan(state, bron);
    var h = '';
    if (modus === 'catalogus') {
      return { open: (bron.id !== 'zelf' ? '<p><button type="button" class="knop knop--link knop--klein" data-actie="catalogus-dicht">Terug naar \u201c' + esc(bron.titel) + '\u201d</button></p>' : '') + '<div class="catalogus">' +
        '<div class="veld catalogus__zoek"><label class="veld__label" for="catalogus-zoek">Zoek een gegeven</label>' +
        '<input class="invoer" type="text" id="catalogus-zoek" autocomplete="off" value="' + esc(ui.zoek) + '"></div>' +
        '<p class="catalogus__teller" id="catalogus-teller" aria-live="polite">' + keuzeLijst(state).length + ' gekozen</p>' +
        '<div id="catalogus-gekozen">' + chipsHtml(state) + '</div>' +
        '<div id="catalogus-resultaat">' + resultaatHtml(state) + '</div></div>', meer: '' };
    }
    var meer = '';
    if (bron.stappen.length) {
      meer += '<ol class="lijst bron__stappen">' + bron.stappen.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>';
    }
    if (bron.link) {
      meer += '<p><a href="' + esc(bron.link.url) + '" target="_blank" rel="noopener">Open ' + esc(bron.link.tekst) + '<span class="verborgen"> (opent in een nieuw tabblad)</span></a></p>';
    }
    (bron.queries || []).forEach(function (q, i) {
      meer += '<div class="bron__query"><p class="bron__querykop">' + esc(q.label) + '</p>' +
        '<pre class="bron__code" tabindex="0"><code>' + esc(q.tekst) + '</code></pre>' +
        '<button type="button" class="knop knop--secundair knop--klein" data-kopieer="' + i + '">Kopieer</button></div>';
    });
    if ((bron.queries || []).length) meer += '<p class="toelichting" id="bron-kopieer-status" role="status"></p>';
    meer += programmaHtml(bron);
    h += '<input type="file" id="aanleveren-bestand" class="verborgen" accept=".xlsx,.csv" tabindex="-1">' +
      '<div id="aanleveren-bestandsstatus" aria-live="polite">' + bestandHtml(state) + '</div>';
    return { open: h, meer: meer };
  }

  var WIJZEN = [['beschrijven', 'Beschrijven, plakken of Word/PDF uploaden'], ['vragen', 'Vragen beantwoorden'], ['bestand', 'Bestand of database']];

  function wijzeHtml(w) {
    return '<fieldset class="keuzegroep"><legend class="keuzegroep__legenda">Hoe wilt u het aanleveren?</legend>' +
      WIJZEN.map(function (x) {
        return '<label class="vinkje"><input type="radio" name="invoer-wijze" id="invoer-wijze-' + x[0] + '" value="' + x[0] + '"' +
          (w === x[0] ? ' checked' : '') + '><span>' + esc(x[1]) + '</span></label>';
      }).join('') + '</fieldset>';
  }

  // Het formulier zonder waarden: die zet vulFormulier er via de DOM in.
  function formulierHtml(state) {
    var inv = invoerVan(state), ti = CS.tenderinvoer;
    if (!ti) return '';
    return ti.velden(aankoopVan(state).tender).filter(function (v) { return ti.zichtbaar(v, inv.waarden); }).map(function (v) {
      var id = 'invoer-' + esc(v.id), at = ' id="' + id + '" data-veld="' + esc(v.id) + '"';
      var uit = v.uitleg ? '<p class="toelichting" id="' + id + '-uitleg">' + esc(v.uitleg) + '</p>' : '';
      var ad = v.uitleg ? ' aria-describedby="' + id + '-uitleg"' : '';
      if (v.type === 'janee') {
        return '<div class="veld"><label class="vinkje"><input type="checkbox"' + at + ad + '><span>' + esc(v.label) + '</span></label>' + uit + '</div>';
      }
      var l = '<div class="veld"><label class="veld__label" for="' + id + '">' + esc(v.label) + '</label>' + uit;
      if (v.type === 'keuze') {
        return l + '<select class="keuze"' + at + ad + '><option value="">Kies</option>' +
          (v.opties || []).map(function (o) { return '<option value="' + esc(o) + '">' + esc(o) + '</option>'; }).join('') + '</select></div>';
      }
      if (v.type === 'getal') return l + '<input class="invoer invoer--kort" type="number" min="' + (typeof v.min === 'number' ? v.min : 0) + '" step="1"' + at + ad + '></div>';
      return l + '<input class="invoer" type="text" maxlength="300"' + at + ad + '></div>';
    }).join('');
  }

  function vulFormulier(el, state) {
    var w = invoerVan(state).waarden;
    [].slice.call(el.querySelectorAll('[data-veld]')).forEach(function (f) {
      var x = w[f.getAttribute('data-veld')];
      if (f.type === 'checkbox') f.checked = x === true;
      else if (typeof x === 'string' || typeof x === 'number') f.value = String(x);
    });
  }

  function documentStatusHtml() {
    var h = '';
    if (ui.docBezig) h += '<p class="toelichting">Bezig met lezen.</p>';
    if (ui.docFout) h += '<div class="melding melding--fout" role="alert"><p>' + esc(ui.docFout) + '</p></div>';
    if ((ui.docWaarschuwingen || []).length) {
      h += '<div class="melding melding--waarschuwing"><ul class="lijst">' + ui.docWaarschuwingen.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>';
    }
    return h;
  }

  function invoerHtml(state, w) {
    var inv = invoerVan(state), h = '';
    if (w === 'beschrijven') {
      h += '<div class="veld"><label class="veld__label" for="invoer-tekst">In eigen woorden beschrijven</label>' +
        '<textarea class="invoer plak__vak" id="invoer-tekst" rows="5" maxlength="40000">' + esc(inv.tekst) + '</textarea></div>' +
        '<div class="veld"><label class="veld__label" for="invoer-document">Word- of PDF-bestand</label>' +
        '<input class="invoer" type="file" id="invoer-document" accept=".docx,.pdf,.txt"></div>' +
        '<p><button type="button" class="knop knop--secundair" id="invoer-zet-om" data-actie="zet-om">Zet om</button></p>' +
        '<div id="invoer-document-status" aria-live="polite">' + documentStatusHtml() + '</div>';
    }
    if (w === 'vragen' || inv.omgezet) {
      var uitleg = '';
      if (w === 'beschrijven') {
        uitleg = '<p class="toelichting" id="invoer-uitleg">' + (inv.bron === 'taalmodel' ? 'Een taalmodel heeft uw tekst omgezet naar deze antwoorden.' : 'Uw tekst is omgezet naar deze antwoorden.') +
          ' Controleer ze. De vaste regels bepalen daarna het niveau.</p>';
      }
      h += '<div id="invoer-formulier">' + formulierHtml(state) + '</div>' + meerHtml(uitleg);
    }
    return h;
  }

  function aanleverenRender(state) {
    var w = wijzeVan(state);
    var lr = lichteRouteVan(state);
    if (lr.licht) {
      return '<div class="melding melding--info" id="lichte-route"><p>' + esc(lr.reden) + '</p></div>' + invoerHtml(state, 'vragen');
    }
    // Standaard: de soorten gegevens die bij de tender horen, met vinkjes. Al het andere staat in "Meer".
    var andere = !afgeleidActief(state), lijst = andere ? [] : afgeleideGegevens(state), uit = gegevensUitLijst(state);
    var h = lijst.length ? '<ul class="lijst lijst--vinkjes" id="gegevens-afgeleid">' + lijst.map(function (g) {
      return '<li><label class="vinkje"><input type="checkbox" data-gegeven="' + esc(g.sleutel) + '"' + (uit.indexOf(g.sleutel) < 0 ? ' checked' : '') + '><span>' + esc(g.naam) + '</span></label></li>';
    }).join('') + '</ul>' : '';
    var meer = w === 'bestand' ? wijzeHtml(w) + aanleverenBestandRender(state) : wijzeHtml(w) + invoerHtml(state, w);
    return h + meerHtml(meer, 'meer', andere || !lijst.length || !!w, 'gegevens-meer');
  }

  function aanleverenBestandRender(state) {
    var bron = bronVan(state);
    var select = '<div class="veld"><label class="verborgen" for="aanleveren-bron-keuze">Waar staan uw gegevens?</label>' +
      '<select class="keuze" id="aanleveren-bron-keuze" name="aanleveren-bron"><option value="">Kies</option>' +
      GROEPEN.map(function (g) {
        var leden = BRONNEN.filter(function (b) { return b.groep === g; });
        if (!leden.length) return '';
        return '<optgroup label="' + esc(g) + '">' + leden.map(function (b) {
          return '<option value="' + b.id + '"' + (bron && bron.id === b.id ? ' selected' : '') + '>' + esc(b.titel) + '</option>';
        }).join('') + '</optgroup>';
      }).join('') + '</select></div>';
    var zelfLink = '';
    if (!bron || (bron.id !== 'zelf' && modusVan(state, bron) !== 'catalogus')) {
      zelfLink = '<p class="aanleveren__zelf"><button type="button" class="knop knop--link" data-actie="catalogus-open" id="aanleveren-catalogus-link">Kies zelf uit een lijst van gegevenssoorten</button></p>';
    }
    if (!bron) return select + meerHtml(zelfLink);
    var paneel = bronPaneelHtml(state, bron);
    return select + paneel.open + meerHtml(zelfLink + geheugenHtml(state) + paneel.meer);
  }

  function kopieer(tekst, klaar) {
    function reserve() {
      var ta = document.createElement('textarea');
      ta.value = tekst; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      var ok = false;
      try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      klaar(ok);
    }
    try {
      if (root.navigator && root.navigator.clipboard && root.navigator.clipboard.writeText) {
        root.navigator.clipboard.writeText(tekst).then(function () { klaar(true); }, reserve);
        return;
      }
    } catch (e) { /* reserve */ }
    reserve();
  }

  function aanleverenKoppel(el, state, app) {
    function q(sel) { return el.querySelector(sel); }
    var inv = invoerVan(state);
    var tekstVak = q('#invoer-tekst');
    if (tekstVak) tekstVak.value = inv.tekst;
    vulFormulier(el, state);

    function veldWijzig(t) {
      var id = t.getAttribute('data-veld'), ti = CS.tenderinvoer, v = null;
      ti.velden(aankoopVan(state).tender).forEach(function (x) { if (x.id === id) v = x; });
      if (!v) return;
      if (v.type === 'janee') inv.waarden[id] = !!t.checked;
      else if (v.type === 'getal') { var n = parseInt(t.value, 10); if (isFinite(n) && n >= 0) inv.waarden[id] = n; else delete inv.waarden[id]; }
      else if (t.value) inv.waarden[id] = t.value;
      else delete inv.waarden[id];
      bouwKolommen(state); bewaar(app);
    }
    function docStatus() { var c = q('#invoer-document-status'); if (c) c.innerHTML = documentStatusHtml(); }
    // Eén knop: een gekozen Word- of PDF-bestand wordt gelezen en de tekst komt in het vak; getypte of geplakte tekst wordt direct omgezet.
    function zetOm() {
      var knop = q('#invoer-zet-om');
      if (knop && knop.disabled) return;
      inv.wijze = 'beschrijven';
      var DI = CS.documentinvoer;
      var fi = q('#invoer-document'), file = fi && fi.files && fi.files[0];
      var tekst = (q('#invoer-tekst') || {}).value || inv.tekst || '';
      var lang = String(tekst).length > 4000;
      if (!file && !String(tekst).trim()) { ui.docFout = 'Kies een bestand of plak tekst.'; ui.docWaarschuwingen = []; docStatus(); return; }
      var velden = CS.tenderinvoer.velden(aankoopVan(state).tender);
      var tender = aankoopVan(state).tender;
      if (knop) knop.disabled = true;
      ui.docBezig = true; ui.docFout = ''; ui.docWaarschuwingen = []; docStatus();
      function klaar() { ui.docBezig = false; bouwKolommen(state); bewaar(app); herteken(app); }
      function fout(e) {
        ui.docBezig = false;
        ui.docFout = (e && e.message) || 'Dit document kon niet worden gelezen.';
        if (knop) knop.disabled = false;
        docStatus();
      }
      if (!file && !lang) {
        if (!CS.vertaler) { ui.docBezig = false; if (knop) knop.disabled = false; return; }
        inv.tekst = tekst;
        CS.vertaler.vertaal(tekst, velden).then(function (r) {
          inv.waarden = r.waarden || {}; inv.omgezet = true; inv.bron = r.bron || '';
          klaar();
        }, function () { ui.docBezig = false; if (knop) knop.disabled = false; docStatus(); });
        return;
      }
      if (!DI || !CS.vertaler) { fout(new Error('Documenten lezen is nu niet beschikbaar.')); return; }
      var lees;
      try { lees = file ? DI.leesDocument(file) : Promise.resolve(DI.leesTekst(tekst)); } catch (e) { lees = Promise.reject(e); }
      Promise.resolve(lees).then(function (doc) {
        ui.docWaarschuwingen = doc.waarschuwingen || [];
        inv.tekst = String(doc.tekst || '').slice(0, 40000);
        return DI.naarVoorstel(doc.tekst, tender, {});
      }).then(function (voorstel) {
        var b = DI.bevestig(voorstel);
        inv.waarden = b.waarden || {}; inv.omgezet = true; inv.bron = voorstel.bron || '';
        klaar();
      }).catch(fout);
    }

    function vulStatus() {
      var c = q('#aanleveren-bestandsstatus');
      if (c) c.innerHTML = bestandHtml(state);
    }
    function updateAlles() {
      var teller = q('#catalogus-teller');
      if (teller) teller.textContent = keuzeLijst(state).length + ' gekozen';
      var ch = q('#catalogus-gekozen');
      if (ch) ch.innerHTML = chipsHtml(state);
      var set = keuzeSet(state), cat = catalogus();
      var boxen = el.querySelectorAll('input[data-item]');
      for (var i = 0; i < boxen.length; i++) boxen[i].checked = !!set[boxen[i].getAttribute('data-item')];
      var tl = el.querySelectorAll('[data-domein-teller]');
      for (var j = 0; j < tl.length; j++) {
        var id = tl[j].getAttribute('data-domein-teller'), its = cat.perDomein[id] || [], n = 0;
        its.forEach(function (it) { if (set[it.id]) n++; });
        tl[j].textContent = n ? n + ' van ' + its.length + ' gekozen' : its.length + ' gegevens';
      }
      var s = q('#aanleveren-samenvatting');
      if (s) s.textContent = samenvattingHtml(state);
    }
    function wijzigKeuze() { bouwKolommen(state); bewaar(app); updateAlles(); }

    function leesBestand(file) {
      if (!file) return;
      if (!CS.lezer || typeof CS.lezer.leesKoppen !== 'function') {
        ui.fout = 'Bestanden lezen is nu niet beschikbaar. U kunt de kolomnamen ook plakken of zelf aanklikken.';
        vulStatus(); return;
      }
      var token = ++ui.token;
      ui.lezen = true; ui.fout = ''; vulStatus();
      var p;
      try { p = CS.lezer.leesKoppen(file); } catch (e) { p = Promise.reject(e); }
      Promise.resolve(p).then(function (res) {
        if (token !== ui.token) return;
        ui.lezen = false;
        state.bestand = res;
        bouwKolommen(state); bewaar(app); vulStatus(); updateAlles();
      }).catch(function (e) {
        if (token !== ui.token) return;
        ui.lezen = false;
        ui.fout = (e && e.message) || 'Dit bestand kon niet worden gelezen. Probeer een ander bestand.';
        vulStatus();
      });
    }

    function zetKeuze(ids, aan) {
      var lijst = keuzeLijst(state), set = keuzeSet(state);
      ids.forEach(function (id) {
        if (aan && !set[id]) { set[id] = true; lijst.push(id); }
        if (!aan && set[id]) { delete set[id]; }
      });
      if (!aan) state.gekozenItems = lijst.filter(function (id) { return set[id]; });
      wijzigKeuze();
    }

    function vulDomein(det) {
      var id = det.getAttribute('data-domein'), box = det.querySelector('.catalogus__items');
      if (box && !box.firstChild) box.innerHTML = itemsHtml(catalogus().perDomein[id] || [], keuzeSet(state), false);
    }

    function geheugenBestand(f) {
      if (!f || !CS.geheugen) return;
      var lezer = new FileReader();
      lezer.onload = function () {
        var r = CS.geheugen.importeer(String(lezer.result || ''));
        ui.geheugenMelding = r.ok ? 'Geladen voor ' + r.organisatie + '.' : 'Dit bestand is niet te lezen.';
        if (r.ok) {
          bouwKolommen(state); bewaar(app); herteken(app);
        } else {
          var s = q('#geheugen-status'); if (s) s.textContent = ui.geheugenMelding;
        }
      };
      lezer.onerror = function () { var s = q('#geheugen-status'); if (s) s.textContent = 'Dit bestand is niet te lezen.'; };
      lezer.readAsText(f);
    }

    el.addEventListener('change', function (e) {
      var t = e.target;
      if (!t) return;
      if (t.getAttribute && t.getAttribute('data-gegeven')) {
        var sl = t.getAttribute('data-gegeven'), uitL = gegevensUitLijst(state).filter(function (x) { return x !== sl; });
        if (!t.checked) uitL.push(sl);
        state.gegevensUit = uitL;
        bouwKolommen(state); bewaar(app);
      } else if (t.name === 'invoer-wijze') {
        inv.wijze = t.value; ui.modus = '';
        bouwKolommen(state); bewaar(app); herteken(app);
      } else if (t.getAttribute && t.getAttribute('data-veld') && el.querySelector('#invoer-formulier')) {
        veldWijzig(t);
        if (t.type === 'checkbox') {
          var fm = q('#invoer-formulier');
          if (fm) { fm.innerHTML = formulierHtml(state); vulFormulier(fm, state); }
        }
      } else if (t.name === 'aanleveren-bron') {
        ui.modus = '';
        if (!t.value) return;
        state.bron = t.value;
        state.aanlevering = t.value === 'zelf' ? 'kiezen' : 'bestand';
        bewaar(app); herteken(app);
      } else if (t.id === 'aanleveren-bestand') {
        var f = t.files && t.files[0];
        if (f) leesBestand(f);
        try { t.value = ''; } catch (x) { /* ok */ }
      } else if (t.id === 'geheugen-bestand') {
        geheugenBestand(t.files && t.files[0]);
        try { t.value = ''; } catch (x2) { /* ok */ }
      } else if (t.getAttribute && t.getAttribute('data-item')) {
        zetKeuze([t.getAttribute('data-item')], !!t.checked);
      }
    });

    el.addEventListener('input', function (e) {
      var t = e.target;
      if (!t) return;
      if (t.id === 'invoer-tekst') {
        inv.tekst = t.value; bewaar(app);
      } else if (t.getAttribute && t.getAttribute('data-veld') && t.type !== 'checkbox' && el.querySelector('#invoer-formulier')) {
        veldWijzig(t);
      } else if (t.id === 'catalogus-zoek') {
        ui.zoek = t.value;
        var r = q('#catalogus-resultaat');
        if (r) r.innerHTML = resultaatHtml(state);
      } else if (t.id === 'aanleveren-plak') {
        state.plakTekst = t.value;
        bouwKolommen(state); bewaar(app);
        var v = q('#plak-voorbeeld');
        if (v) v.innerHTML = plakVoorbeeldHtml(state);
        var s = q('#aanleveren-samenvatting');
        if (s) s.textContent = samenvattingHtml(state);
      }
    });

    el.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' && e.target && e.target.id === 'catalogus-zoek') e.preventDefault();
    });

    el.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null;
      if (!b) return;
      var actie = b.getAttribute('data-actie');
      if (actie === 'zet-om') {
        zetOm();
      } else if (actie === 'catalogus-open') {
        if (!bronVan(state)) { state.bron = 'zelf'; state.aanlevering = 'kiezen'; ui.modus = ''; } else { ui.modus = 'catalogus'; }
        bewaar(app); herteken(app);
      } else if (actie === 'catalogus-dicht') {
        ui.modus = ''; herteken(app);
      } else if (actie === 'wissel') {
        ui.modus = modusVan(state, bronVan(state)) === 'bestand' ? 'plak' : 'bestand';
        herteken(app);
      } else if (actie === 'kies') {
        var inp = q('#aanleveren-bestand');
        if (inp) inp.click();
      } else if (actie === 'wis-bestand') {
        ui.token++; ui.lezen = false; ui.fout = '';
        state.bestand = null; bouwKolommen(state); bewaar(app); vulStatus(); updateAlles();
      } else if (actie === 'alles-wissen') {
        state.gekozenItems = []; wijzigKeuze();
      } else if (actie === 'domein-alles' || actie === 'domein-niets') {
        var d = b.getAttribute('data-domein');
        var ids = (catalogus().perDomein[d] || []).map(function (it) { return it.id; });
        zetKeuze(ids, actie === 'domein-alles');
      } else if (actie === 'laad-geheugen') {
        var gi = q('#geheugen-bestand');
        if (gi) gi.click();
      } else if (actie === 'deel') {
        try {
          var org = aankoopVan(state).organisatie.trim();
          var blob = new Blob([CS.geheugen.exporteer(org)], { type: 'application/json' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob);
          a.download = 'indeling-' + (CS.geheugen.norm(org).replace(/\s+/g, '-') || 'organisatie') + '.json';
          document.body.appendChild(a); a.click(); document.body.removeChild(a);
          setTimeout(function () { URL.revokeObjectURL(a.href); }, 1000);
          var gs = q('#geheugen-status'); if (gs) gs.textContent = 'Het bestand is gedownload.';
        } catch (x3) { var gs2 = q('#geheugen-status'); if (gs2) gs2.textContent = 'Downloaden lukt niet.'; }
      } else if (b.hasAttribute('data-hergebruik')) {
        var u = CS.geheugen.lijst(aankoopVan(state).organisatie.trim())[parseInt(b.getAttribute('data-hergebruik'), 10)];
        if (!u) return;
        var regelsT = ['table_name\tcolumn_name'].concat((u.kolommen || []).map(function (k) {
          return (k.blad || PLAK_BLAD).replace(/[\t\r\n]+/g, ' ') + '\t' + String(k.naam).replace(/[\t\r\n]+/g, ' ');
        }));
        state.plakTekst = regelsT.join('\n'); ui.modus = 'plak';
        if (!state.bron || state.bron === 'zelf') { state.bron = 'computer'; state.aanlevering = 'bestand'; }
        bouwKolommen(state); bewaar(app); herteken(app);
      } else if (b.hasAttribute('data-kopieer')) {
        var bron = bronVan(state), qq = bron && bron.queries && bron.queries[parseInt(b.getAttribute('data-kopieer'), 10)];
        if (!qq) return;
        kopieer(qq.tekst, function (ok) {
          var st = q('#bron-kopieer-status');
          if (st) st.textContent = ok ? 'Gekopieerd.' : 'Kopiëren lukt niet. Selecteer de query en kopieer hem zelf.';
        });
      } else if (b.hasAttribute('data-kopieer-bericht')) {
        var br = bronVan(state);
        if (!br) return;
        kopieer(beheerderBericht(br), function (ok) {
          var st2 = q('#bron-bericht-status');
          if (st2) st2.textContent = ok ? 'Gekopieerd.' : 'Kopiëren lukt niet. Selecteer het bericht en kopieer het zelf.';
        });
      } else if (b.hasAttribute('data-weg')) {
        zetKeuze([b.getAttribute('data-weg')], false);
      }
    });

    el.addEventListener('toggle', function (e) {
      var det = e.target;
      if (det && det.getAttribute && det.getAttribute('data-domein')) {
        var id = det.getAttribute('data-domein');
        ui.open[id] = !!det.open;
        if (det.open) vulDomein(det);
      }
    }, true);

    // Slepen en neerzetten
    function vakVan(e) { return e.target.closest ? e.target.closest('[data-vak]') : null; }
    el.addEventListener('dragover', function (e) {
      var v = vakVan(e);
      if (v) { e.preventDefault(); v.classList.add('uploadvak--sleep'); }
    });
    el.addEventListener('dragleave', function (e) {
      var v = vakVan(e);
      if (v) v.classList.remove('uploadvak--sleep');
    });
    el.addEventListener('drop', function (e) {
      var v = vakVan(e);
      if (!v) return;
      e.preventDefault();
      v.classList.remove('uploadvak--sleep');
      var f = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) leesBestand(f);
    });
  }

  CS.schermen.push({
    id: 'aanleveren', volgorde: 2, titel: 'Deze gegevens horen bij uw tender', kort: 'Gegevens',
    render: aanleverenRender,
    koppel: aanleverenKoppel,
    valideer: function (state) {
      if (afgeleidActief(state) && !lichteRouteVan(state).licht) bouwKolommen(state);   // de lijst volgt de actuele tender en richtlijnen
      if ((state.kolommen || []).length > 0) {
        if (!lichteRouteVan(state).licht && !state.kolommen.some(function (k) { return k.soort === 'onbekend'; })) {
          // Niets onbekends: de stap Controle valt weg.
          state.gegevensBevestigd = true;
          if (CS.geheugen) CS.geheugen.bewaar(state);
        }
        if (lichteRouteVan(state).licht) {
          // Lichte route: de controle- en indelingsstap vervallen, de vaste regels rekenen direct met de antwoorden.
          state.gegevensBevestigd = true;
          if (CS.geheugen) CS.geheugen.bewaar(state);
        }
        return [];
      }
      var w = wijzeVan(state);
      if (w === '') return [{ veldId: 'gegevens-meer', tekst: 'Kies minstens één gegeven.' }];
      if (w === 'vragen') return [{ veldId: 'invoer-omschrijving', tekst: 'Kies minstens één gegeven.' }];
      if (w === 'beschrijven') return [{ veldId: 'invoer-tekst', tekst: 'Kies een bestand of plak tekst.' }];
      var b = bronVan(state);
      if (!b) return [{ veldId: 'aanleveren-bron-keuze', tekst: 'Kies waar uw gegevens staan.' }];
      if (ui.modus === 'catalogus') return [{ veldId: 'catalogus-zoek', tekst: 'Kies minstens één gegeven.' }];
      var veld = b.id === 'zelf' ? 'catalogus-zoek' : 'aanleveren-bestand-knop';
      return [{ veldId: veld, tekst: 'Kies minstens één gegeven.' }];
    }
  });

  /* ---- V5: niveau achter soort, spelling ---- */
  var ctx = { state: null };
  function bivVan(soortId) {
    var l = soorten();
    for (var i = 0; i < l.length; i++) if (l[i].id === soortId && l[i].biv) return l[i].biv;
    return { b: null, i: null, v: 'onbekend' };
  }
  function niveauLabelVoorSoort(soortId, state) {
    try {
      if (!soortId || soortId === 'onbekend' || !state || !CS.indeling || !CS.indeling.niveauVoorGroep) return '';
      var biv = CS.indeling.bivVoorstel ? CS.indeling.bivVoorstel(soortId) : bivVan(soortId);
      var u = CS.indeling.niveauVoorGroep((state.aankoop || {}).kritikaliteit, biv, soortId);
      var nv = regels().niveaus || [];
      for (var i = 0; i < nv.length; i++) if (nv[i].id === u.niveau) return nv[i].label || '';
    } catch (e) { /* geen niveau tonen */ }
    return '';
  }
  function soortOptieTekst(s) {
    var n = niveauLabelVoorSoort(s.id, ctx.state);
    return s.label + (n ? ' - ' + n : '');
  }

  function afstand(a, b, max) {
    if (Math.abs(a.length - b.length) > max) return max + 1;
    var vorig = [], i, j;
    for (j = 0; j <= b.length; j++) vorig[j] = j;
    for (i = 1; i <= a.length; i++) {
      var huidig = [i], laagste = i;
      for (j = 1; j <= b.length; j++) {
        var v = Math.min(vorig[j] + 1, huidig[j - 1] + 1, vorig[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
        huidig[j] = v;
        if (v < laagste) laagste = v;
      }
      if (laagste > max) return max + 1;
      vorig = huidig;
    }
    return vorig[b.length];
  }
  function maxAfstand(n) { return n >= 5 ? 2 : (n === 4 ? 1 : -1); }

  var woordenCache = null, spellingCache = {};
  function woordenlijst() {
    var items = (CS.catalogus && CS.catalogus.items) || [];
    if (woordenCache && woordenCache.n === items.length) return woordenCache.lijst;
    var lijst = [], gezien = {};
    items.forEach(function (it) {
      (it.trefwoorden || []).forEach(function (t) {
        var n = norm(t);
        if (n.length < 4 || gezien[n]) return;
        gezien[n] = true;
        lijst.push({ t: t, n: n, c: n.replace(/ /g, ''), soort: it.soort });
      });
    });
    woordenCache = { n: items.length, lijst: lijst };
    spellingCache = {};
    return lijst;
  }
  function spellingVoor(naam) {
    var n = norm(naam), c = n.replace(/ /g, '');
    var max = maxAfstand(c.length);
    if (max < 0) return null;
    if (spellingCache.hasOwnProperty(n)) return spellingCache[n];
    var beste = null, bd = max + 1;
    woordenlijst().forEach(function (w) {
      var d1 = afstand(c, w.c, max);
      if (d1 < bd) { bd = d1; beste = w; }
    });
    var uit = beste && bd > 0 ? { woord: beste.t, soort: beste.soort } : null;
    spellingCache[n] = uit;
    return uit;
  }
  function spellingHtml(k) {
    if (k.spellingOk || k.handmatig || (k.soort !== 'onbekend' && !k.itemId)) return '';
    var v = spellingVoor(k.naam);
    if (!v) return '';
    return '<div class="spelling">Bedoelt u <strong>' + esc(v.woord) + '</strong>? ' +
      '<button type="button" class="knop knop--secundair knop--klein" data-spelling="' + esc(k.id) + '">Ja</button></div>';
  }
  // Tender "Anders": dichtstbijzijnde tendersoort-label op woordniveau.
  function tenderSpelling(tekst) {
    var lijst = Array.isArray(CS.tendersoorten) ? CS.tendersoorten : [];
    var inv = norm(tekst).split(' ').filter(function (w) { return w.length >= 4; });
    var beste = null, bd = 99, exact = false;
    inv.forEach(function (w) {
      var max = maxAfstand(w.length);
      lijst.forEach(function (t) {
        norm(t.label || t.naam || '').split(' ').forEach(function (lw) {
          if (lw.length < 4) return;
          var d1 = afstand(w, lw, max);
          if (d1 === 0) exact = true;
          else if (d1 <= max && d1 < bd) { bd = d1; beste = t; }
        });
      });
    });
    return exact ? null : beste;
  }
  function tenderSpellingHtml(tekst) {
    var t = tenderSpelling(tekst);
    if (!t) return '';
    return '<p class="veld__hulp spelling">Bedoelt u <strong>' + esc(t.label || t.naam || t.id) + '</strong>? ' +
      '<button type="button" class="knop knop--secundair knop--klein" data-tender-voorstel="' + esc(t.id) + '">Ja</button></p>';
  }

  /* ================================================================== */
  /* Scherm 3: gegevens                                                  */
  /* ================================================================== */
  function soortVoorbeelden(id) {
    var c = catalogus(), uit = [], gezien = {};
    var mijn = (c.items || []).filter(function (it) { return it.soort === id; }).map(function (it, i) {
      var tw = it.trefwoorden; if (typeof tw === 'string') tw = tw.split(/[|;]/);
      return { it: it, i: i, n: (tw || []).length };
    }).sort(function (a, b) { return b.n - a.n || a.i - b.i; }).map(function (x) { return x.it; });
    mijn.forEach(function (it) {
      if (uit.length >= 3) return;
      var tw = it.trefwoorden;
      if (typeof tw === 'string') tw = tw.split(/[|;]/);
      var w = String((tw && tw[0]) || '').trim();
      if (!w || w.length > 24 || gezien[w]) return;
      gezien[w] = 1; uit.push(w);
    });
    if (uit.length < 2) {
      soorten().forEach(function (s) {
        if (s.id === id && s.voorbeelden) uit = String(s.voorbeelden).split(',').slice(0, 3).map(function (x) { return x.trim(); }).filter(Boolean);
      });
    }
    return uit;
  }
  function voorbeeldRegel(id) {
    var v = soortVoorbeelden(id);
    return v.length ? '<span class="gegeven__voorbeeld">Zulke gegevens heten meestal: ' + esc(v.join(', ')) + '.</span>' : '';
  }
  function soortTekst(k) {
    var r = String(k.reden || '');
    if (k.soort === 'onbekend' || /^(Eerder|U gaf|U koos|Spelling)/.test(r)) return r;
    var m = /^De kolomnaam bevat "[^"]*"(?: \(((?:[^()]|\([^()]*\))*)\))?\./.exec(r);
    return (m && m[1]) || soortLabel(k.soort);
  }
  function redenHtml(k) {
    if (k.handmatig) {
      return '<span>Door u gewijzigd. Het voorstel was: ' + esc(soortLabel(k.voorstelSoort)) + '.</span> ' +
        '<button type="button" class="knop knop--link knop--klein" data-terug="' + esc(k.id) + '">Terug naar voorstel</button>' +
        (k.soort !== 'onbekend' ? voorbeeldRegel(k.soort) : '');
    }
    return esc(soortTekst(k)) + spellingHtml(k);
  }
  function vlagHtml(k) {
    return k.soort === 'onbekend' ? ' <span class="label label--uitzoeken">Uitzoeken</span>' : '';
  }

  function rijHtml(k, toonBlad) {
    var opties = soorten().map(function (s) {
      return '<option value="' + esc(s.id) + '"' + (k.soort === s.id ? ' selected' : '') + '>' + esc(soortOptieTekst(s)) + '</option>';
    }).join('');
    return '<tr data-rij="' + esc(k.id) + '">' +
      '<th scope="row">' + esc(k.naam) + (toonBlad ? '<br><span class="toelichting">' + esc(k.blad) + '</span>' : '') +
      '<span data-vlag="1">' + vlagHtml(k) + '</span></th>' +
      '<td><label class="verborgen" for="soort-' + esc(k.id) + '">Soort gegevens voor ' + esc(k.naam) + '</label>' +
      '<select class="keuze" id="soort-' + esc(k.id) + '" data-kolom="' + esc(k.id) + '">' + opties + '</select></td>' +
      '<td data-reden="1">' + redenHtml(k) + '</td></tr>';
  }

  function tabelHtml(kols, toonBlad) {
    return '<div class="tabelwrap"><table class="tabel tabel--compact tabel--rustig"><thead><tr>' +
      '<th scope="col">Kolomnaam</th><th scope="col">Soort gegevens</th><th scope="col">Waarom</th></tr></thead><tbody>' +
      kols.map(function (k) { return rijHtml(k, toonBlad); }).join('') + '</tbody></table></div>';
  }

  function onbekendEerst(kols) {
    return kols.map(function (k, i) { return { k: k, i: i }; }).sort(function (a, b) {
      var x = a.k.soort === 'onbekend' ? 0 : 1, y = b.k.soort === 'onbekend' ? 0 : 1;
      return x - y || a.i - b.i;
    }).map(function (o) { return o.k; });
  }

  function telGegevens(state) {
    var kols = state.kolommen || [], onb = 0;
    kols.forEach(function (k) { if (k.soort === 'onbekend') onb++; });
    return { totaal: kols.length, onbekend: onb, herkend: kols.length - onb };
  }

  function waarschuwingHtml() { return ''; }

  function profielHtml(state) {
    var ind = CS.indeling;
    if (!ind || typeof ind.profiel !== 'function') return '';
    var p;
    try { p = ind.profiel(state); } catch (e) { return ''; }
    var voorbeeld = /^Voorbeeld:/.test((state.aankoop || {}).naam || '');
    return '<div class="profiel" id="gegevens-profiel">' +
      (voorbeeld ? '<p class="profiel__voorbeeld"><span class="casussen__label">Voorbeeld</span> ' + esc(String(state.aankoop.naam).replace(/^Voorbeeld: /, '')) + '</p>' : '') +
      '<p class="profiel__regel">' + esc(ind.profielRegel(p)) + '</p>' +
      '<details class="uitklap"><summary>Waarom dit profiel?</summary>' +
      '<p class="toelichting">Het profiel volgt de classificatietoets (beta): hoe kritiek het proces is, hoe snel het weer moet werken (B), hoe betrouwbaar de gegevens moeten zijn (I) en hoe vertrouwelijk (V). Bij B en I telt de hoogste score. Het wordt nooit opgeteld.</p>' +
      '<ul class="lijst">' + p.redenen.map(function (r) { return '<li>' + esc(r) + '</li>'; }).join('') + '</ul></details></div>';
  }

  function soortenHulpHtml() {
    var l = soorten().filter(function (s) { return s.id !== 'onbekend'; });
    return '<details class="uitklap" id="gegevens-soorten"><summary>Welke soort past?</summary><ul class="lijst">' + l.map(function (s) {
      var vb = String(s.voorbeelden || '').split(',').slice(0, 2).map(function (x) { return x.trim(); }).filter(Boolean).join(' en ');
      return '<li><strong>' + esc(s.kort || s.label) + '.</strong> ' + esc(s.uitleg || '') + (vb ? ' Bijvoorbeeld: ' + esc(vb) + '.' : '') + '</li>';
    }).join('') + '</ul></details>';
  }

  function gegevensRender(state) {
    ctx.state = state;
    var kols = state.kolommen || [];
    var t = telGegevens(state);
    if (!kols.length) {
      return '<div class="melding melding--waarschuwing"><p>Er zijn nog geen gegevens.</p></div>';
    }
    var onb = kols.filter(function (k) { return k.soort === 'onbekend'; });
    var her = kols.filter(function (k) { return k.soort !== 'onbekend'; });
    var bladSet = {};
    kols.forEach(function (k) { bladSet[k.blad] = 1; });
    var toonBlad = Object.keys(bladSet).length > 1;

    var bulkOpties = '<option value="">Kies een soort</option>' + soorten().filter(function (s) { return s.id !== 'onbekend'; }).map(function (s) {
      return '<option value="' + esc(s.id) + '">' + esc(soortOptieTekst(s)) + '</option>';
    }).join('');
    var boven;
    if (onb.length) {
      boven = '<h2 class="tussenkop">Nog onbekend (' + onb.length + ')</h2>' +
        '<div id="gegevens-waarschuwing" aria-live="polite">' + waarschuwingHtml(onb.length) + '</div>' +
        '<div class="rij" id="gegevens-bulk">' +
        '<label for="gegevens-bulk-soort">Zet alle onbekende op</label>' +
        '<select class="keuze" id="gegevens-bulk-soort">' + bulkOpties + '</select>' +
        '<button type="button" class="knop knop--secundair knop--klein" data-actie="bulk">Toepassen</button></div>' +
        tabelHtml(onb, toonBlad);
    } else {
      boven = '<div id="gegevens-waarschuwing" aria-live="polite"></div>';
    }
    var herkend = her.length ? '<details class="uitklap" id="gegevens-herkend"' + (ui.herkendOpen ? ' open' : '') + '><summary>Automatisch herkend (' + her.length + ')</summary>' +
      tabelHtml(her, toonBlad) + '</details>' : '';

    var cijfers = '<dl class="overzicht">' +
      '<div class="overzicht__rij"><dt>Gegevens</dt><dd id="cijfer-totaal">' + t.totaal + '</dd></div>' +
      '<div class="overzicht__rij"><dt>Onbekend</dt><dd id="cijfer-onbekend">' + t.onbekend + '</dd></div></dl>' +
      '<span id="cijfer-herkend" hidden>' + t.herkend + '</span>';
    // Open staat alleen wat de gebruiker nog moet kiezen; profiel, cijfers, hulp en de herkende gegevens staan onder Meer.
    var hulp = onb.length ? soortenHulpHtml() : '';
    return boven + meerHtml(profielHtml(state) + cijfers + hulp + herkend);
  }

  function gegevensKoppel(el, state, app) {
    function kolomVan(id) {
      var l = state.kolommen || [];
      for (var i = 0; i < l.length; i++) if (l[i].id === id) return l[i];
      return null;
    }
    function werkRijBij(k) {
      var rij = el.querySelector('tr[data-rij="' + k.id + '"]');
      if (!rij) return;
      var v = rij.querySelector('[data-vlag]'), r = rij.querySelector('[data-reden]'), s = rij.querySelector('select');
      if (v) v.innerHTML = vlagHtml(k);
      if (r) r.innerHTML = redenHtml(k);
      if (s) s.value = k.soort;
    }
    function werkCijfersBij() {
      var t = telGegevens(state), x;
      if ((x = el.querySelector('#cijfer-totaal'))) x.textContent = t.totaal;
      if ((x = el.querySelector('#cijfer-herkend'))) x.textContent = t.herkend;
      if ((x = el.querySelector('#cijfer-onbekend'))) x.textContent = t.onbekend;
      if ((x = el.querySelector('#gegevens-profiel'))) {
        var nw = document.createElement('div'); nw.innerHTML = profielHtml(state);
        var open = !!(x.querySelector('details') && x.querySelector('details').open);
        if (nw.firstChild) { if (open) { var dd = nw.querySelector('details'); if (dd) dd.open = true; } x.parentNode.replaceChild(nw.firstChild, x); }
      }
      if ((x = el.querySelector('#gegevens-waarschuwing'))) x.innerHTML = waarschuwingHtml(t.onbekend);
    }

    el.addEventListener('change', function (e) {
      var t = e.target;
      if (t && t.getAttribute && t.getAttribute('data-kolom')) {
        var k = kolomVan(t.getAttribute('data-kolom'));
        if (!k) return;
        k.soort = t.value;
        k.handmatig = k.soort !== k.voorstelSoort;
        bewaar(app);
        werkRijBij(k); werkCijfersBij();
      }
    });

    el.addEventListener('toggle', function (e) {
      if (e.target && e.target.id === 'gegevens-herkend') ui.herkendOpen = !!e.target.open;
    }, true);

    el.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null;
      if (!b) return;
      var spel = b.getAttribute('data-spelling');
      if (spel) {
        var ks = kolomVan(spel);
        var sv = ks ? spellingVoor(ks.naam) : null;
        if (!ks || !sv) return;
        ks.voorstelSoort = sv.soort; ks.soort = sv.soort; ks.handmatig = false; ks.spellingOk = true;
        ks.reden = 'Spelling aangepast van ' + ks.naam + ' naar ' + sv.woord + '.';
        bewaar(app); herteken(app);
        return;
      }
      var terug = b.getAttribute('data-terug');
      if (terug) {
        var k = kolomVan(terug);
        if (!k) return;
        k.soort = k.voorstelSoort; k.handmatig = false;
        bewaar(app);
        werkRijBij(k); werkCijfersBij();
        return;
      }
      if (b.getAttribute('data-actie') === 'bulk') {
        var sel = el.querySelector('#gegevens-bulk-soort');
        if (!sel || !sel.value) { if (sel) sel.focus(); return; }
        (state.kolommen || []).forEach(function (k2) {
          if (k2.soort === 'onbekend') { k2.soort = sel.value; k2.handmatig = k2.soort !== k2.voorstelSoort; }
        });
        bewaar(app); herteken(app);
      }
    });
  }

  CS.schermen.push({
    id: 'gegevens', volgorde: 3, titel: 'Klopt het soort gegevens?', kort: 'Controle',
    inhoudBreed: true,
    // Staat er niets onbekends in de gegevens, dan valt deze stap vanzelf weg (de stappenbalk houdt vijf stappen).
    vanzelfOverslaan: function (state) {
      var k = (state && state.kolommen) || [];
      return k.length > 0 && !k.some(function (x) { return x.soort === 'onbekend'; });
    },
    render: gegevensRender,
    koppel: gegevensKoppel,
    valideer: function (state) {
      if (!(state.kolommen || []).length) {
        return [{ veldId: 'titel', tekst: 'Er zijn geen gegevens. Ga terug en lever een bestand aan of kies gegevens.' }];
      }
      state.gegevensBevestigd = true;
      if (CS.geheugen) CS.geheugen.bewaar(state);
      return [];
    }
  });

})(typeof globalThis !== 'undefined' ? globalThis : this);
