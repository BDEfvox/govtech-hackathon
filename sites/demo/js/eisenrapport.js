// Eisenset, rapport en Word-contract voor de site van 9 december (synthese met main).
// Eisen: CS.selectie (141 eisen, zelfde regels als contracten/regels/selecteer.py). Niveau: CS.tenderNiveau (matrix K x D).
// Bijlagen voor de bonuspunten: C6 register (CS.register), C5 landingszones en C1 open source (CS.bijlagen),
// C2 volwassenheidsmodel (contracten/volwassenheid/domeinen.yaml), C3 gezamenlijke inkoop.
// Huisstijl alleen in het eindproduct: kleur, letter en logo van de verzender (CS.logos), verder overal dezelfde opmaak; met een demoregel.
// Vaste regels, geen taalmodel; alleen de tenderspecifieke eisen (js/tenderspecifiek.js) zijn voorstellen van een taalmodel die de ambtenaar aanneemt. Concept, opgesteld met behulp van AI; niet getoetst door een jurist. Geen juridisch advies.
(function (root) {
  var CS = root.CS = root.CS || {};
  function lijst(x) { return Array.isArray(x) ? x : []; }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function eersteZin(t) { t = String(t || ''); var m = /^(.{20,220}?[.!?])(\s|$)/.exec(t); return m ? m[1] : t.slice(0, 220); }

  // ---------------------------------------------------------------- organisatie en huisstijl
  function aankoop(state) { return (state && state.aankoop) || {}; }
  function groepVan(state) { return aankoop(state).organisatieGroep || ''; }
  // Naam van de organisatie zonder voorvoegsel; ook "Den haag gemeente", "gemeente den haag" en "Den Haag ('s-Gravenhage)".
  function orgKort(state) {
    return String(aankoop(state).organisatie || '').replace(/\s*\(.*\)\s*$/, '')
      .replace(/^(de\s+)?(gemeente|provincie|waterschap|ministerie van)\s+/i, '').replace(/\s+(gemeente|provincie)$/i, '').trim();
  }
  function opdrachtgever(state) {
    var o = String(aankoop(state).organisatie || '').replace(/\s*\(.*\)\s*$/, '').trim();
    if (!o) return 'de opdrachtgever';
    if (groepVan(state) === 'gemeente' && !/gemeente/i.test(o)) return 'Gemeente ' + o;
    var g = lijst((CS.organisaties || {}).groepen).filter(function (x) { return x.id === groepVan(state); })[0];
    var voor = g && String(g.voorvoegsel || '').trim();
    if (voor && o.toLowerCase().indexOf(voor.toLowerCase()) !== 0) return voor + ' ' + o;
    return o;
  }
  // Kleuren en letter: officiele bronnen per waarde in database/huisstijlen.json (10 dec 2026): huisstijlhandboek of
  // design tokens van de organisatie zelf, en de letter van eigen aanbestedingsstukken op TenderNed. Logo's uit database/logos (bron per logo in BRONNEN.md), alleen voor de demo.
  // Adres, partijzin en inkoopvoorwaarden: database/organisaties.yaml (PR 51).
  var HUISSTIJL = {
    'Den Haag': { kleur: '238541', kleur2: '1260A1', font: 'Georgia', fontKop: 'Arial', web: 'Georgia, "Times New Roman", serif', webKop: 'Arial, sans-serif',
      partij: 'De gemeente Den Haag, zetelende te 2511 BT Den Haag aan het Spui 70, te dezen rechtsgeldig vertegenwoordigd door [INVULLEN: functie, naam], daartoe aangewezen door de burgemeester op grond van artikel 171 Gemeentewet en artikel 10:3 Algemene wet bestuursrecht, hierna te noemen: "Opdrachtgever";',
      voorwaarden: 'ICT: GIBIT 2023 (voor alle ICT-opdrachten, ongeacht het bedrag). Overig: VNG Model Algemene Inkoopvoorwaarden 2024; boven de drempel ARIV-2026 (leveringen) en ARVODI-2025 (diensten); UAV 2012 voor werken.' },
    'Amsterdam': { kleur: 'EC0000', kleur2: '004699', font: 'Corbel', web: 'Corbel, Arial, sans-serif',
      partij: 'De gemeente Amsterdam, zetelende te 1011 PN Amsterdam aan de Amstel 1, te dezen rechtsgeldig vertegenwoordigd door [INVULLEN: functie, naam], daartoe gemachtigd door de burgemeester op grond van artikel 171 Gemeentewet, hierna te noemen: "Opdrachtgever";',
      voorwaarden: 'ICT: [CONTROLEREN: ICT-voorwaarden Amsterdam; voorstel GIBIT 2025]. Overig: Algemene Inkoopvoorwaarden Gemeente Amsterdam (leveringen en diensten).' },
    'Purmerend': { kleur: '00365F', kleur2: '007C57', font: 'Corbel', web: 'Corbel, Arial, sans-serif',
      partij: 'De gemeente Purmerend, zetelende te 1441 DM Purmerend aan de Purmersteenweg 42, te dezen rechtsgeldig vertegenwoordigd door [INVULLEN: functie, naam], daartoe gemachtigd door de burgemeester op grond van artikel 171 Gemeentewet, hierna te noemen: "Opdrachtgever";',
      voorwaarden: 'ICT: [CONTROLEREN: voorstel GIBIT 2025]. Overig: [CONTROLEREN: voorstel VNG Model Algemene Inkoopvoorwaarden 2024].' },
    'Rotterdam': { kleur: '00811F', kleur2: '00811F', font: 'Arial', web: 'Arial, sans-serif',
      partij: 'De gemeente Rotterdam, zetelende te 3011 AD Rotterdam aan de Coolsingel 40, te dezen rechtsgeldig vertegenwoordigd door [INVULLEN: functie, naam], daartoe gemachtigd door de burgemeester op grond van artikel 171 Gemeentewet, hierna te noemen: "Opdrachtgever";',
      voorwaarden: 'ICT: [CONTROLEREN: voorstel GIBIT 2025]. Overig: Inkoop- en aanbestedingsbeleid Rotterdam; voor advies DNR 2011 met Addendum 2021.' },
    'Rijksoverheid': { kleur: '154273', kleur2: '154273', font: 'Verdana', web: 'Verdana, Arial, sans-serif',
      partij: 'De Staat der Nederlanden, waarvan de zetel is gevestigd te Den Haag, te dezen vertegenwoordigd door [INVULLEN: ministerie en functie, naam], krachtens het Mandaatbesluit van [INVULLEN: ministerie], hierna te noemen: "Opdrachtgever";',
      voorwaarden: 'ICT: ARBIT-2022 (Algemene Rijksvoorwaarden bij IT-overeenkomsten). Overig: ARVODI-2025 (diensten), ARIV-2026 (leveringen), UAV 2012 (werken).' }
  };
  // Partijzin en voorwaarden komen uit de eisendatabase (database/organisaties.yaml) als die geladen is; kleur en letter hierboven.
  function dbOrg(sleutel) {
    var o = lijst((db() || {}).organisaties).filter(function (x) { return String(x.naam).replace(/^Gemeente\s+/, '').replace(/\s*\(.*\)$/, '') === sleutel; })[0];
    return o || null;
  }
  function huisstijlSleutel(state) {
    var k = orgKort(state).toLowerCase().replace(/^'s-gravenhage$/, 'den haag');
    var hit = Object.keys(HUISSTIJL).filter(function (n) { return n.toLowerCase() === k; })[0];
    if (hit) return hit;
    if (groepVan(state) === 'ministerie' || /^(ministerie|rijk|bzk|bz|jenv|j&v|ocw|vws|ezk|ez|lnv|ienw|i&w|szw|fin|def|azu|az)\b/i.test(String(aankoop(state).organisatie || ''))) return 'Rijksoverheid';
    return '';
  }
  // Zetspiegel van het contract (letter, regelafstand, witruimte, marges) zoals gemeten in echte aanbestedingsstukken op TenderNed;
  // gelijk aan zetspiegel in database/huisstijlen.json (test). Rotterdam en Purmerend: aanname.
  var ZET = {"Amsterdam": {"grootte": 10.5, "regel": 13.9, "na": 0, "titel": 21, "marge": {"boven": 5.6, "onder": 2.5, "links": 2.5, "rechts": 2.5}}, "Den Haag": {"grootte": 9, "regel": 11.8, "na": 11.8, "titel": 14, "marge": {"boven": 2.5, "onder": 2.0, "links": 2.5, "rechts": 2.4}}, "Purmerend": {"grootte": 10, "regel": 12.5, "na": 12.5, "titel": 14, "marge": {"boven": 2.5, "onder": 2.0, "links": 2.5, "rechts": 2.5}}, "Rijksoverheid": {"grootte": 9, "regel": 12.6, "na": 12.6, "titel": 16, "marge": {"boven": 4.7, "onder": 2.0, "links": 2.54, "rechts": 2.4}}, "Rotterdam": {"grootte": 10, "regel": 12.5, "na": 12.5, "titel": 14, "marge": {"boven": 2.5, "onder": 2.0, "links": 2.5, "rechts": 2.5}}};
  // CPV-code op het voorblad van het Word-contract, zoals in elke echte tender (voorstel uit vergelijkbare TenderNed-tenders).
  function metCpv(blokken, state, zet) {
    var cpv = aankoop(state).cpv;
    if (!cpv) return blokken;
    var i = blokken.findIndex(function (b) { return b.soort === 'pagina'; });
    var regel = { soort: 'voorblad', voor: 240, runs: [{ t: 'CPV-code: ' + cpv, sz: zet ? Math.round(zet.grootte * 2) : 20, kleur: '333333' }] };
    return i < 0 ? blokken.concat([regel]) : blokken.slice(0, i).concat([regel], blokken.slice(i));
  }
  function huisstijl(state) {
    var sl = huisstijlSleutel(state), h = HUISSTIJL[sl] || {};
    return { eigen: !!sl, naam: sl, zet: ZET[sl] || null, logo: (sl && CS.logos && CS.logos[sl]) || null, kleur: h.kleur || '154273', kleur2: h.kleur2 || h.kleur || '154273', font: h.font || 'Calibri', fontKop: h.fontKop || h.font || 'Calibri', web: h.web || '', webKop: h.webKop || '',
      partij: (dbOrg(sl) || {}).partij || h.partij || '',
      sjabloon: dbOrg(sl) ? 'contracten/organisaties/' + dbOrg(sl).id + '-sjabloon-seal' : '',
      voorwaarden: (dbOrg(sl) && dbOrg(sl).voorwaarden ? 'ICT: ' + dbOrg(sl).voorwaarden.ict + '. Overig: ' + dbOrg(sl).voorwaarden.overig + '.' : '') || h.voorwaarden || (groepVan(state) === 'gemeente' ? '[CONTROLEREN: voorstel GIBIT 2025 en VNG Model Algemene Inkoopvoorwaarden 2024]' : '[CONTROLEREN: ARBIT-2022 of de eigen inkoopvoorwaarden]') };
  }
  function demoRegel(state) { return 'Demo: nagebouwd sjabloon van een hackathonteam, geen document van ' + opdrachtgever(state).replace(/^Gemeente/, 'de gemeente') + '.'; }

  // ---------------------------------------------------------------- eisen
  var EIS = null;
  function eisVan(id) {
    if (!EIS) { EIS = {}; lijst((CS.selectieregels || {}).eisen).forEach(function (e) { EIS[e.id] = e; }); }
    return EIS[id] || null;
  }
  function tenderLabel(state) {
    var id = aankoop(state).tender;
    var t = lijst(CS.tendersoorten).filter(function (x) { return x.id === id; })[0];
    return t ? t.label : (aankoop(state).naam || 'uw inkoop');
  }
  // Eén selectie voor scherm, afdruk, Word en export.
  function selectie(state, opties) {
    var v = CS.tenderNiveau && CS.tenderNiveau.voorstel(state);
    if (!v || !CS.selectie) return null;
    var toegestaan = lijst(((CS.selectieregels || {}).selectie || {}).datasoorten);
    var ds = CS.tenderNiveau.soorten(state).filter(function (d) { return toegestaan.indexOf(d) >= 0; });
    var t = aankoop(state).tender;
    var ef = CS.tenderNiveau.effectief(state) || { niveau: v.eis, voorgesteld: v.eis, afwijkt: false };
    var r;
    try { r = CS.selectie.selecteer({ niveau: ef.niveau, tender: t && t !== 'anders' ? [t] : [], datasoorten: ds, scope: aankoop(state).scope ? [aankoop(state).scope] : [] }); } catch (e) { return null; }
    var eisen = lijst(r.gekozen).map(function (g) {
      var e = eisVan(g.id) || {};
      return { id: g.id, titel: g.titel, hoofdstuk: e.hoofdstuk || 'Overig', reden: g.reden || e.reden || '', bron: g.bron || e.bron || '',
        wettelijk: !!g.wettelijk_altijd, kern: !!g.kern, tekst: lijst(e.tekst), niveaus: lijst(e.niveaus), vorm: e.vorm || '', ondergrens: e.ondergrens || '', motivering: e.motivering || null };
    });
    var geen = !!(CS.tenderNiveau.geenIct && CS.tenderNiveau.geenIct(state));
    if (geen) {
      // Geen ICT-dienst: alleen algemene, financiele en juridische eisen, de eisen voor deze soort tender en de AVG-eisen.
      var weg = [];
      eisen = eisen.filter(function (e) {
        var blijft = GEEN_ICT_HOOFDSTUK[e.hoofdstuk] && !/^ict-/.test(e.id) || GEEN_ICT_EIS[e.id];
        if (!blijft) weg.push({ id: e.id, titel: e.titel, regel: 'R-GEEN-ICT', groep: 'geen-ict', zichtbaar: true,
          reden: 'Vervalt: bij deze inkoop levert de leverancier geen ICT-dienst en bewaart hij geen gegevens voor de opdrachtgever.' });
        return blijft;
      });
      var ids = {}; eisen.forEach(function (e) { ids[e.id] = true; });
      r = { gekozen: lijst(r.gekozen).filter(function (g) { return ids[g.id]; }), afvallers: weg.concat(lijst(r.afvallers)), klasse: r.klasse, applicaties: r.applicaties };
    }
    var ap = pasToe(state, eisen, r, ef.niveau);
    eisen = ap.eisen; r = ap.ruw;
    v = Object.assign({}, v, { eis: ef.niveau, voorgesteld: ef.voorgesteld, afwijkt: ef.afwijkt, reden: ef.reden, wie: ef.wie, uitleg: v.uitleg });
    r = Object.assign({}, r, { afvallers: lijst(r.afvallers).map(function (a) { return verrijkAfvaller(a, eisen, t, ef.niveau); }) });
    // Aangenomen tenderspecifieke eisen komen na de vaste eisen: in rapport, Word, CSV, JSON en bij het aftekenen.
    var extra = !(opties && opties.zonderTs) && CS.tenderspecifiek ? CS.tenderspecifiek.aangenomen(state) : [];
    if (opties && opties.afgetekendeTs) extra = extra.filter(function (e) { return !!CS.aftekenen && CS.aftekenen.status(state, e).ok; });
    if (extra.length) {
      eisen = eisen.concat(extra);
      r = Object.assign({}, r, { gekozen: lijst(r.gekozen).concat(extra.map(CS.tenderspecifiek.gekozenRij)) });
    }
    return { niveau: v, ruw: r, eisen: eisen, geenIct: geen, afvallers: lijst(r.afvallers).filter(function (a) { return a.zichtbaar; }), alleAfvallers: lijst(r.afvallers) };
  }

  // Motivering per eis die afvalt (opdracht: uitleg bij elke eis die afvalt, herleidbaar). Drie verbeteringen, alleen weergave:
  // 1. een eis voor een andere soort inkoop heet niet 'vervangen' of 'hoger niveau', ook al valt hij eerst op niveau af;
  // 2. bij 'vervangen' staat welk artikel de strengere variant is (zelfde id-stam, bijv. locatie-1 -> locatie-2);
  // 3. elke afvaller krijgt de bron van de eis, zodat de weglating herleidbaar is.
  function stam(id) { return String(id || '').replace(/-\d+$/, ''); }
  function soortLabel(id) { var t = lijst(CS.tendersoortenAlle || CS.tendersoorten).filter(function (x) { return x.id === id; })[0]; return t ? t.label : id; }
  function soortenTekst(ids) {
    var l = lijst(ids).map(soortLabel);
    if (l.length <= 4) return l.length > 1 ? l.slice(0, -1).join(', ') + ' en ' + l[l.length - 1] : (l[0] || '');
    return l.slice(0, 4).join(', ') + ' en ' + (l.length - 4) + ' andere soorten';
  }
  // Opvolger als de id-stam niet overeenkomt (geen persoonsgegevens -> verwerkersrelatie enzovoort).
  var OPVOLGER = { 'geen-persoonsgegevens': ['verwerkersrelatie', 'doelbinding'] };
  function verrijkAfvaller(a, eisen, tender, niveau) {
    var e = eisVan(a.id) || {}, uit = Object.assign({}, a, { bron: a.bron || e.bron || '' });
    var ts = lijst(e.tendersoorten), anders = ts.length && tender && tender !== 'anders' && ts.indexOf(tender) < 0;
    if (anders && (a.groep === 'vervangen' || a.groep === 'hoger-niveau' || a.groep === 'andere-tendersoort')) {
      uit.groep = 'andere-tendersoort';
      var waarom = String(e.afvalreden_tender || '').trim();
      uit.reden = 'U koopt in: ' + soortLabel(tender) + '. Deze eis staat in de database voor ' + soortenTekst(ts) + '. ' +
        (waarom ? waarom + (/[.!?]$/.test(waarom) ? '' : '.') + ' ' : '') +
        'Het systeem neemt hem daarom niet op. Past hij toch bij deze inkoop, dan kan de jurist hem toevoegen met een reden; die keuze komt in het wijzigingslog.';
      return uit;
    }
    if (a.groep === 'vervangen') {
      var hi = Math.max.apply(null, lijst(e.niveaus).length ? e.niveaus : [0]);
      var opvolgers = eisen.filter(function (x) { return x.id !== a.id && (stam(x.id) === stam(a.id) || lijst(OPVOLGER[a.id]).indexOf(x.id) >= 0); });
      var opvolger = opvolgers[0];
      uit.vervangenDoor = opvolger ? opvolger.id : '';
      uit.vervangenDoorAlle = opvolgers.map(function (o) { return { id: o.id, titel: o.titel }; });
      uit.reden = opvolger
        ? 'Deze lichtere variant geldt tot en met SEAL-' + hi + '. Op SEAL-' + niveau + ' staat de strengere variant in het contract: ' + opvolgers.map(function (o) { return 'artikel "' + o.titel + '"'; }).join(' en ') + '. Twee varianten van dezelfde eis naast elkaar zouden elkaar tegenspreken.'
        : 'Deze eis geldt tot en met SEAL-' + hi + '. Op SEAL-' + niveau + ' regelen strengere artikelen in het contract hetzelfde onderwerp' + (e.hoofdstuk ? ' (hoofdstuk ' + e.hoofdstuk + ')' : '') + '.';
    }
    return uit;
  }

  // ---------------------------------------------------------------- aanpassen met reden (workflowstap 7)
  // Een eis weghalen of toevoegen kan alleen met een soort en een toelichting. Soort 'tender': geldt alleen voor deze tender.
  // Soort 'systeem': fout in het systeem; dat gaat later als voorstel naar het Kantoor (nog niet gebouwd).
  // Stap 5: een eis die uit het SEAL-niveau volgt wint van een functionele eis, dus niet weg met reden 'tender'.
  var SOORTEN = { tender: 'Alleen voor deze tender', systeem: 'Fout in het systeem (moet overal anders)' };
  var AP_VOORVOEGSEL = 'cs-aanpassen-v1:';
  var apReserve = {};
  function apNorm(s) { return String(s == null ? '' : s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
  function apSleutel(state) { return AP_VOORVOEGSEL + apNorm(aankoop(state).organisatie) + '|' + apNorm(aankoop(state).tender) + '|' + apNorm(aankoop(state).naam); }
  function apLeeg() { return { weg: [], toegevoegd: [], gewijzigd: [], opgenomen: [], afgetekend: {}, log: [] }; }
  function apSchoon(d) {
    var u = apLeeg();
    if (d && typeof d === 'object') { u.weg = lijst(d.weg).filter(function (x) { return x && x.id; }); u.toegevoegd = lijst(d.toegevoegd).filter(function (x) { return x && x.id && x.tekst; }); u.gewijzigd = lijst(d.gewijzigd).filter(function (x) { return x && x.id && lijst(x.tekst).length; }); u.opgenomen = lijst(d.opgenomen).filter(function (x) { return x && x.id; }); if (d.afgetekend && typeof d.afgetekend === 'object') u.afgetekend = d.afgetekend; u.log = lijst(d.log); }
    return u;
  }
  function ap(state) {
    if (!state) return apLeeg();
    if (!state.eisAanpassingen) {
      var ruw = null, k = apSleutel(state);
      try { ruw = root.localStorage.getItem(k); } catch (e) { ruw = apReserve[k] || null; }
      if (ruw == null) ruw = apReserve[k] || null;
      var d = null; try { d = ruw ? JSON.parse(ruw) : null; } catch (e2) { d = null; }
      state.eisAanpassingen = apSchoon(d);
    }
    return state.eisAanpassingen;
  }
  function apBewaar(state) {
    var k = apSleutel(state), t = JSON.stringify(ap(state));
    apReserve[k] = t;
    try { root.localStorage.setItem(k, t); } catch (e) { /* geblokkeerd: alleen in dit tabblad */ }
  }
  // Volgt de eis uit het SEAL-niveau? Dan wint hij van een functionele eis (stap 5).
  function volgtUitSeal(e, niveau) {
    if (!e) return false;
    return niveau >= 2 && (!!e.kern || !!e.wettelijk || lijst(e.niveaus).length < 5);
  }
  function wieTekst(w) { w = String(w == null ? '' : w).trim(); return w || 'ambtenaar'; }
  // Wie past aan: een ingelogde jurist (demo-login) gaat voor op het vrije veld.
  function wieVan(state, w) { var j = state && state.jurist; return j && j.naam ? j.naam + ' (jurist)' : wieTekst(w); }
  function nu() { return new Date().toISOString(); }
  // Wijzigings- en aftekenlog: wie deed wat, wanneer en waarom. Nooit wissen, alleen aanvullen.
  function apLog(state, actie, id, titel, reden, wie) {
    var j = state && state.jurist;
    ap(state).log.push({ tijd: nu(), wie: j && j.naam ? j.naam : wieTekst(wie), rol: j && j.naam ? 'jurist' : 'ambtenaar', actie: actie, eisId: id, titel: titel || '', reden: reden || '' });
  }
  function vervalAftekening(state, id, titel) {
    var a = ap(state);
    if (a.afgetekend[id]) { delete a.afgetekend[id]; apLog(state, 'aftekening vervallen', id, titel, 'De tekst is gewijzigd; de jurist moet opnieuw aftekenen.'); }
  }
  function controleReden(soort, toelichting) {
    if (!SOORTEN[soort]) return 'Kies eerst waarom u deze eis aanpast.';
    if (!String(toelichting == null ? '' : toelichting).trim()) return 'Vul een toelichting in. Zonder toelichting mag een eis niet worden aangepast.';
    return '';
  }
  function weghalen(state, id, soort, toelichting, wie) {
    var f = controleReden(soort, toelichting);
    if (f) return { ok: false, fout: f };
    var s = selectie(state), e = s && s.eisen.filter(function (x) { return x.id === id; })[0];
    if (!e) return { ok: false, fout: 'Deze eis staat niet in de lijst.' };
    if (soort === 'tender' && volgtUitSeal(e, s.niveau.eis)) return { ok: false, fout: 'Deze eis volgt uit SEAL-' + s.niveau.eis + ' en wint van een functionele eis. Weghalen kan alleen als fout in het systeem.' };
    var a = ap(state);
    if (a.weg.filter(function (x) { return x.id === id; })[0]) return { ok: false, fout: 'Deze eis is al weggehaald.' };
    a.weg.push({ id: id, titel: e.titel, soort: soort, reden: String(toelichting).trim(), door: wieVan(state, wie), datum: new Date().toISOString().slice(0, 10), tijd: nu() });
    apLog(state, 'weggehaald', id, e.titel, SOORTEN[soort] + ': ' + String(toelichting).trim(), wie); delete a.afgetekend[id];
    apBewaar(state);
    return { ok: true };
  }
  function toevoegen(state, tekst, soort, toelichting, wie) {
    tekst = String(tekst == null ? '' : tekst).trim();
    if (!tekst) return { ok: false, fout: 'Schrijf eerst de eis die u wilt toevoegen.' };
    var f = controleReden(soort, toelichting);
    if (f) return { ok: false, fout: f };
    var a = ap(state), n = 1;
    a.toegevoegd.forEach(function (x) { var m = /^extra-(\d+)$/.exec(x.id); if (m) n = Math.max(n, Number(m[1]) + 1); });
    a.toegevoegd.push({ id: 'extra-' + n, tekst: tekst, soort: soort, reden: String(toelichting).trim(), door: wieVan(state, wie), datum: new Date().toISOString().slice(0, 10), tijd: nu() });
    apLog(state, 'toegevoegd', 'extra-' + n, tekst.slice(0, 90), SOORTEN[soort] + ': ' + String(toelichting).trim(), wie);
    apBewaar(state);
    return { ok: true };
  }
  // Tekst van een artikel aanpassen (knop Wijzig, wens Octavian 10 dec): elk lid op een eigen regel, altijd met reden.
  function wijzigen(state, id, tekst, soort, toelichting, wie) {
    var leden = String(tekst == null ? '' : tekst).split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
    if (!leden.length) return { ok: false, fout: 'De tekst is leeg. Wilt u de eis weghalen, gebruik dan Eis weghalen.' };
    var f = controleReden(soort, toelichting);
    if (f) return { ok: false, fout: f };
    var a = ap(state);
    a.gewijzigd = a.gewijzigd.filter(function (x) { return x.id !== id; });
    a.gewijzigd.push({ id: id, tekst: leden, soort: soort, reden: String(toelichting).trim(), door: wieVan(state, wie), datum: new Date().toISOString().slice(0, 10), tijd: nu() });
    var te = (eisVan(id) || {}).titel || id;
    apLog(state, 'gewijzigd', id, te, SOORTEN[soort] + ': ' + String(toelichting).trim(), wie); vervalAftekening(state, id, te);
    apBewaar(state);
    return { ok: true };
  }
  // Een eis uit de database die niet gekozen was, toch opnemen (lijst "Misschien relevant"). De ambtenaar kiest.
  function opnemen(state, id, wie) {
    if (!eisVan(id)) return { ok: false, fout: 'Deze eis staat niet in de database.' };
    var a = ap(state);
    if (a.opgenomen.filter(function (x) { return x.id === id; })[0]) return { ok: false, fout: 'Deze eis is al opgenomen.' };
    a.opgenomen.push({ id: id, door: wieVan(state, wie), datum: new Date().toISOString().slice(0, 10), tijd: nu() });
    apLog(state, 'opgenomen', id, (eisVan(id) || {}).titel || id, 'Opgenomen uit Misschien relevant', wie);
    apBewaar(state);
    return { ok: true };
  }
  function terugzetten(state, id) {
    var a = ap(state), tel = function () { return a.weg.length + a.toegevoegd.length + a.gewijzigd.length + a.opgenomen.length; }, n = tel();
    a.weg = a.weg.filter(function (x) { return x.id !== id; });
    a.toegevoegd = a.toegevoegd.filter(function (x) { return x.id !== id; });
    a.gewijzigd = a.gewijzigd.filter(function (x) { return x.id !== id; });
    a.opgenomen = a.opgenomen.filter(function (x) { return x.id !== id; });
    var terug = tel() < n;
    if (terug) { var tt = (eisVan(id) || {}).titel || id; apLog(state, 'teruggezet', id, tt, 'Aanpassing ongedaan gemaakt'); vervalAftekening(state, id, tt); }
    apBewaar(state);
    return terug;
  }
  function pasToe(state, eisen, r, niveau) {
    var a = ap(state);
    if (!a.weg.length && !a.toegevoegd.length && !a.gewijzigd.length && !a.opgenomen.length) return { eisen: eisen, ruw: r };
    var wijz = {}; a.gewijzigd.forEach(function (x) { wijz[x.id] = x; });
    eisen = eisen.map(function (e) {
      var x = wijz[e.id];
      return x ? Object.assign({}, e, { tekst: x.tekst.slice(), aangepast: x }) : e;
    });
    var opg = {}; a.opgenomen.forEach(function (x) { opg[x.id] = x; });
    var weg = {}; a.weg.forEach(function (x) { weg[x.id] = x; });
    var afv = [], gek = [];
    lijst(r.afvallers).forEach(function (f) {
      var x = opg[f.id];
      if (!x) { afv.push(f); return; }
      var e = eisVan(f.id) || {};
      eisen.push({ id: f.id, titel: f.titel, hoofdstuk: e.hoofdstuk || 'Overig', reden: e.reden || '', bron: e.bron || '', wettelijk: false, kern: false,
        tekst: lijst(e.tekst), niveaus: lijst(e.niveaus), vorm: e.vorm || '', ondergrens: e.ondergrens || '', motivering: e.motivering || null, opgenomen: x, nietGekozenOmdat: f.reden });
    });
    var rest = eisen.filter(function (e) {
      var x = weg[e.id];
      if (!x) return true;
      afv.push({ id: e.id, titel: e.titel, regel: 'weggehaald', groep: 'weggehaald', zichtbaar: true, kern: !!e.kern,
        reden: SOORTEN[x.soort] + ': ' + x.reden + ' (' + wieTekst(x.door) + ', ' + (x.datum || '') + ')' + (x.soort === 'systeem' ? ' [Voorstel voor het Kantoor]' : '') });
      return false;
    });
    var gid = {}; rest.forEach(function (e) { gid[e.id] = true; });
    gek = lijst(r.gekozen).filter(function (g) { return gid[g.id]; });
    a.opgenomen.forEach(function (x) { if (gid[x.id]) { var e = eisVan(x.id) || {}; gek.push({ id: x.id, titel: e.titel || x.id, reden: 'Aanbeveling overgenomen door ' + wieTekst(x.door), bron: e.bron || '', kern: false, opmerking: 'Opgenomen uit Misschien relevant' }); } });
    a.toegevoegd.forEach(function (x) {
      var titel = x.tekst.length > 90 ? x.tekst.slice(0, 87) + '...' : x.tekst;
      rest.push({ id: x.id, titel: titel, hoofdstuk: 'Toegevoegd door de organisatie', reden: SOORTEN[x.soort] + ': ' + x.reden, bron: 'Toegevoegd door ' + wieTekst(x.door) + ' op ' + (x.datum || ''),
        wettelijk: false, kern: false, tekst: [x.tekst], niveaus: [], extra: true });
      gek.push({ id: x.id, titel: titel, reden: SOORTEN[x.soort] + ': ' + x.reden, bron: 'Toegevoegd door ' + wieTekst(x.door), kern: false, opmerking: 'Toegevoegd door de organisatie' + (x.soort === 'systeem' ? ' [Voorstel voor het Kantoor]' : '') });
    });
    return { eisen: rest, ruw: { gekozen: gek, afvallers: afv, klasse: r.klasse, applicaties: r.applicaties } };
  }
  function aanpasHtml(state) {
    var a = ap(state), h = '';
    if (!a.weg.length && !a.toegevoegd.length && !a.gewijzigd.length && !a.opgenomen.length) return '';
    function rij(x, wat, tekst) {
      return '<li><strong>' + wat + ':</strong> ' + esc(tekst) + '<br><span class="r-klein">' + esc(SOORTEN[x.soort]) + '. Reden: ' + esc(x.reden) + ' Door: ' + esc(wieTekst(x.door)) + (x.datum ? ', ' + esc(x.datum) : '') + '.</span></li>';
    }
    h += '<h2>5. Aanpassingen met reden (' + (a.weg.length + a.toegevoegd.length + a.gewijzigd.length + a.opgenomen.length) + ')</h2><p class="r-klein">Elke aanpassing heeft een reden en een naam. Zonder naam staat er ambtenaar.</p><ul class="r-afvallers">' +
      a.weg.map(function (x) { return rij(x, 'Weggehaald', x.titel); }).join('') + a.toegevoegd.map(function (x) { return rij(x, 'Toegevoegd', x.tekst); }).join('') +
      a.gewijzigd.map(function (x) { return rij(x, 'Tekst aangepast', (eisVan(x.id) || {}).titel || x.id); }).join('') +
      a.opgenomen.map(function (x) { return '<li><strong>Opgenomen uit de aanbevelingen:</strong> ' + esc((eisVan(x.id) || {}).titel || x.id) + '<br><span class="r-klein">Door: ' + esc(wieTekst(x.door)) + (x.datum ? ', ' + esc(x.datum) : '') + '.</span></li>'; }).join('') + '</ul>';
    var sys = a.weg.filter(function (x) { return x.soort === 'systeem'; }).map(function (x) { return rij(x, 'Weghalen', x.titel); })
      .concat(a.toegevoegd.filter(function (x) { return x.soort === 'systeem'; }).map(function (x) { return rij(x, 'Toevoegen', x.tekst); }));
    if (sys.length) h += '<h3>Voorstel voor het Kantoor (volgende stap, nog niet gebouwd)</h3><p class="r-klein">Deze aanpassingen zijn een fout in het systeem en moeten overal anders. Het Kantoor beoordeelt ze straks. Nu gelden ze alleen in dit rapport.</p><ul class="r-afvallers">' + sys.join('') + '</ul>';
    return h;
  }
  // Knoppen op het scherm (niet in print en Word).
  // Knop Wijzig onderaan elk artikel (wens Octavian 10 dec): tekst aanpassen of de eis weghalen, altijd met reden.
  function eisKnop(e, niveau, uid) {
    var zwaar = volgtUitSeal(e, niveau);
    // De sjabloontekst, niet de ingevulde: anders staat een waarde uit open plekken daarna vast in het artikel.
    var huidig = lijst(e.tekst).join('\n');
    return '<details class="er-aanpas er-wijzig print-verberg"><summary class="knop knop--secundair knop--klein">Wijzig</summary><div class="er-aanpas__vak" data-id="' + esc(e.id) + '">' +
      '<label class="veld__label" for="' + uid + '-tekst">Tekst van dit artikel (elk lid op een eigen regel)</label>' +
      '<p class="veld__hint">Laat wat tussen {{ }} of [ ] staat staan: dat vult het systeem zelf in.</p>' +
      '<textarea class="invoer er-wijzigtekst" id="' + uid + '-tekst" rows="' + Math.min(14, Math.max(5, lijst(e.tekst).length * 3)) + '">' + esc(huidig) + '</textarea>' +
      redenVelden(uid, false) +
      '<div class="er-knoppen"><button type="button" class="knop knop--primair knop--klein" data-actie="er-wijzig">Wijziging opslaan</button></div><p class="r-klein er-fout" role="alert" hidden></p></div></details>' +
      '<details class="er-aanpas er-verwijder print-verberg"><summary class="knop knop--secundair knop--klein">Verwijder</summary><div class="er-aanpas__vak" data-id="' + esc(e.id) + '">' +
      (zwaar ? '<p class="r-klein"><strong>Deze eis volgt uit SEAL-' + niveau + ' en wint van een functionele eis.</strong> Verwijderen kan alleen als fout in het systeem.</p>' : '') +
      redenVelden(uid + '-v', false) +
      '<div class="er-knoppen"><button type="button" class="knop knop--primair knop--klein" data-actie="er-weg">Eis verwijderen</button></div><p class="r-klein er-fout" role="alert" hidden></p></div></details>';
  }
  // Haak voor js/open-plekken.js: een goedgekeurde waarde uit bronnen vervangt de standaardwaarde.
  function lidTekst(e, i, p, state, v) { return CS.openPlekken ? CS.openPlekken.vul(e, i, p, state, v, vulIn) : vulIn(p, state, v); }
  function redenVelden(uid, alleenSysteem) {
    return '<fieldset class="er-reden"><legend class="r-klein">Waarom?</legend>' +
      '<label class="radio"><input type="radio" name="' + uid + '" value="tender"' + (alleenSysteem ? ' disabled' : '') + '> ' + esc(SOORTEN.tender) + '</label> ' +
      '<label class="radio"><input type="radio" name="' + uid + '" value="systeem"> ' + esc(SOORTEN.systeem) + '</label></fieldset>' +
      '<label class="veld__label er-toel-label">Toelichting (verplicht)</label><p class="veld__hint">Geef zoveel mogelijk context: wat is er bij deze tender anders, wie heeft dit besloten en waarom. De jurist en latere collega\'s lezen dit terug.</p>' +
      '<textarea class="invoer er-toelichting" rows="7"></textarea>' +
      '<label class="veld__label">Wie past dit aan? (niet verplicht, anders ambtenaar)</label><input type="text" class="invoer er-wie">';
  }
  function toevoegHtml() {
    return '<details class="er-aanpas print-verberg"><summary class="knop knop--secundair knop--klein">Eis toevoegen</summary><div class="er-aanpas__vak" data-nieuw="1">' +
      '<label class="r-klein">De eis (vrije tekst)<br><textarea class="er-tekst" rows="3"></textarea></label><br>' + redenVelden('er-nieuw', false) +
      '<button type="button" class="knop knop--secundair knop--klein" data-actie="er-toevoeg">Eis toevoegen</button><p class="r-klein er-fout" role="alert" hidden></p></div></details>';
  }
  function terugKnop(id) { return ' <button type="button" class="knop knop--secundair knop--klein print-verberg" data-actie="er-terug" data-id="' + esc(id) + '">Terugzetten</button>'; }
  var GEEN_ICT_HOOFDSTUK = { 'Algemeen': 1, 'Financieel en juridisch': 1, 'Specifiek voor deze tendersoort': 1 };
  var GEEN_ICT_EIS = { verwerkersrelatie: 1, doelbinding: 1, geheimhouding: 1, 'beveiliging-1': 1, incidenten: 1, meldplichten: 1, vernietiging: 1, 'bijlage-b': 1 };
  // Bronnen per eis uit de eisendatabase (database/, PR 51; js/eisendatabase.js is daar gegenereerd).
  var DBE = null, DBB = null;
  // Korte wetnaam voor citaten die alleen een artikel noemen ("art. 28 lid 3").
  var KORT = { avg: 'AVG', aw2012: 'Aanbestedingswet 2012', bw6: 'BW', cra: 'Cyberweerbaarheidsverordening', dataact: 'Data Act', nis2: 'NIS2-richtlijn' };
  function db() { return CS.eisendatabase || null; }
  function dbEis(id) {
    if (!db()) return null;
    if (!DBE) { DBE = {}; DBB = {}; lijst(db().eisen).forEach(function (e) { DBE[e.id] = e; }); lijst(db().bronnen).forEach(function (b) { DBB[b.id] = b; }); }
    return DBE[id] || null;
  }
  // [{ tekst, url }] voor scherm, print en Word. Teamwerk wordt "eigen afleiding projectteam".
  function bronnenVan(id, ruw) {
    var e = dbEis(id);
    if (!e) { var t = bronTekst(ruw); return t ? [{ tekst: t, url: '' }] : []; }
    var uit = [], eigen = false, gezien = {};
    lijst(e.bronnen).forEach(function (r) {
      var b = DBB[r.bron] || {};
      if (!b.openbaar) { eigen = true; return; }
      var c = String(r.citaat || b.label || r.bron);
      if (r.bron === 'svb-atlas') c = 'SVB-maatregelenbibliotheek (concept) ' + c;
      else if (r.bron === 'esb') c = 'Aanbesteding Hilversum, ' + c.replace(/^ESB\s*/, '');
      else if (/^art\./.test(c) && KORT[r.bron]) c = KORT[r.bron] + ' ' + c;
      if (gezien[c]) return; gezien[c] = true;
      uit.push({ tekst: c, url: b.url && !/^https:\/\/(www\.)?(tenderned\.nl|github\.com\/govtechnl\/onegov3-inkooptafel)\/?$/.test(b.url) ? b.url : '', geraadpleegd: /^bevestigd/.test(String(b.url_status || '')) ? GERAADPLEEGD : '' });
    });
    // Wet- en regelgeving eerst, SVB-concept daarna: op papier staan alleen de eerste twee.
    uit = uit.filter(function (b) { return !/^SVB-/.test(b.tekst); }).concat(uit.filter(function (b) { return /^SVB-/.test(b.tekst); }));
    if (eigen) uit.push({ tekst: 'eigen afleiding projectteam, december 2026', url: '' });
    return uit;
  }
  // Datum waarop de bronlinks met de hand in een browser zijn geopend en vergeleken (database/bronnen.yaml, url_status 'bevestigd').
  var GERAADPLEEGD = '10 december 2026';
  function bronHtml(id, ruw) {
    // Op papier alleen de eerste twee bronnen; de rest staat op het scherm, in Word en in de export.
    var bb = bronnenVan(id, ruw), datum = bb.some(function (b) { return b.geraadpleegd; }) ? ' <span class="r-geraadpleegd">(links geraadpleegd op ' + GERAADPLEEGD + ')</span>' : '';
    return bb.map(function (b, i) {
      var t = b.url ? '<a href="' + esc(b.url) + '" target="_blank" rel="noopener">' + esc(b.tekst) + '</a>' : esc(b.tekst);
      return i < 2 ? (i ? '; ' : '') + t : '<span class="r-meerbron">; ' + t + '</span>';
    }).join('') + datum;
  }
  // Bron in gewone taal: interne werkbestanden van het team worden "eigen afleiding projectteam".
  function bronTekst(b) {
    var eigen = false;
    var delen = String(b || '').split(/;\s*/).filter(function (d) {
      if (/redteam|contracten-[AB]\b|eisen\.md|loopholes|geen wetsartikel gecontroleerd/i.test(d)) { eigen = true; return false; }
      return d.trim() && !/^\(.*\)$/.test(d.trim());
    }).map(function (d) { return d.replace(/\s*\((?:[^()]*\.md[^()]*|contracten-[^()]*)\)/g, '').trim(); });
    if (eigen) delen.push('eigen afleiding projectteam, december 2026');
    var t = delen.join('; ');
    return t ? t.charAt(0).toUpperCase() + t.slice(1) : '';
  }
  // Invulvelden in de eisteksten, zoals contracten/generator/maak.py ze vult.
  var NIVEAUNAAM = { 0: 'No Sovereignty', 1: 'Jurisdictional Sovereignty', 2: 'Data Sovereignty', 3: 'Technological Sovereignty', 4: 'Full Digital Sovereignty' };
  function vulIn(t, state, v) {
    var kol = lijst(state && state.kolommen).map(function (k) { return k && k.naam; }).filter(Boolean);
    return vulStandaard(String(t).replace(/\{\{\s*opdrachtgever\s*\}\}/g, opdrachtgever(state))
      .replace(/\{\{\s*aankoop\s*\}\}/g, String(aankoop(state).naam || tenderLabel(state)).replace(/^Voorbeeld:\s*/, ''))
      .replace(/\{\{\s*niveau\s*\}\}/g, 'SEAL-' + v.eis).replace(/\{\{\s*niveaunaam\s*\}\}/g, NIVEAUNAAM[v.eis] || '')
      .replace(/\{\{\s*gegevens\s*\}\}/g, kol.length ? kol.join(', ') : '[INVULLEN: namen van de gegevens of kolommen]')
      .replace(/\{\{\s*\w+\s*\}\}/g, '[INVULLEN]'), state, v);
  }
  // Invulvelden zoveel mogelijk vooraf invullen (wens Octavian 10 dec): standaardvoorstellen per SEAL-niveau,
  // gebaseerd op GIBIT/ARBIT-gebruik en de Hilversumse leidraad (herstel 4 uur, 1 werkdag). Alles blijft CONCEPT;
  // alleen wat alleen de leverancier of de ondertekenaar weet, blijft open.
  function datumOver(maanden) {
    var d = new Date(); d.setDate(1); d.setMonth(d.getMonth() + maanden);
    return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
  }
  // Een kaal getal krijgt de eenheid uit de open plek ([INVULLEN: minuten] wordt "60 minuten"), tenzij die er al achter staat.
  function metEenheid(waarde, label, na) {
    var eenheid = String(label || '').trim();
    if (!/^\d+([.,]\d+)?$/.test(String(waarde))) return waarde;
    if (!/^(minuten|uren|uur|dagen|werkdagen|kalenderdagen|weken|maanden|jaar|jaren)$/i.test(eenheid)) return waarde;
    if (/^\s*(minuten|minuut|uren|uur|dagen|dag|werkdagen|werkdag|kalenderdagen|weken|week|maanden|maand|jaar|jaren)\b/i.test(na)) return waarde;
    return waarde + ' ' + eenheid;
  }
  function vulStandaard(t, state, v) {
    var n = v ? v.eis : 2, streef = v ? v.streef : n, k = Math.max(2, Math.min(4, n || 2));
    var hs = huisstijl(state), rijk = groepVan(state) === 'ministerie' || hs.naam === 'Rijksoverheid';
    var P = function (o) { return o[k]; };
    var REGELS = [
      [/voorstel (\d+)/, function (m) { return m[1]; }],
      [/statutaire naam|statutair gevestigd te $|Kamer van Koophandel onder nummer $|tabel door Leverancier|exitplan van Leverancier/, '[in te vullen door Leverancier]'],
      [/vertegenwoordigd door $/, '[naam en functie ondertekenaar]'],
      [/looptijd/, '4 jaar, met verlengopties'],
      [/niet binnen $/, P({ 2: '72', 3: '24', 4: '8' })],
      [/voldoet binnen $/, '6'],
      [/gaat in op $/, 'de dag na ondertekening'],
      [/duurt $/, '4 jaar'],
      [/overeenkomst $/, '2'],
      [/verlengen met $/, '12'],
      [/van toepassing: $/, hs.voorwaarden.replace(/\.$/, '')],
      [/rechtbank $/, rijk ? 'Den Haag' : 'van het arrondissement waarin Opdrachtgever is gevestigd'],
      [/het model $|organisatie: $/, rijk ? 'Model verwerkersovereenkomst Rijksoverheid' : 'VNG Standaard Verwerkersovereenkomst Gemeenten'],
      [/geheim tot $/, P({ 2: '2', 3: '5', 4: '10' })],
      [/boete van $/, null],
      [/aan te vragen ten minste $|voor de wijziging|ten minste $(?=)/, null],
      [/onverwijld, en uiterlijk binnen $/, P({ 2: '24', 3: '12', 4: '4' })],
      [/dienst na een verstoring binnen $|hersteltijd van $|Hersteltijd: $/, P({ 2: '8 uur', 3: '4 uur', 4: '2 uur' })],
      [/gegevensverlies van ten hoogste $|gegevensverlies: $/, P({ 2: '4 uur', 3: '1 uur', 4: '15 minuten' })],
      [/herstelpunt van $/, P({ 2: '240', 3: '60', 4: '15' })],
      [/Controle vindt plaats $/, P({ 2: '1', 3: '1', 4: '2' })],
      [/per jaar, na $/, '10'],
      [/herstelt bevindingen binnen $/, '20'],
      [/geldt tot uiterlijk $/, datumOver(12)],
      [/beschikbaarheid van ten minste $|Beschikbaarheid: $/, P({ 2: '99,5%', 3: '99,8%', 4: '99,9%' })],
      [/verbeurt hij een boete van $/, '5%'],
      [/Boete bij onderschrijding: $/, '5% van de maandvergoeding'],
      [/maandvergoeding per $/, '0,1 procentpunt'],
      [/tot een maximum van $/, '50%'],
      [/werkdagen van $/, '8.00 tot 18.00 uur'],
      [/bewaartermijn is $|bewaart de logs ten minste $/, '2'],
      [/worden pas na $/, '7'],
      [/beslist binnen $/, '4'],
      [/kosteloos over|Gegevens binnen $/, '30 dagen'],
      [/gedurende $/, '12'],
      [/dienst binnen $/, '6 maanden'],
      [/Unie binnen $|gebreken binnen $|nadat .{0,40}$|binnen $/, '30 dagen'],
      [/factureert $/, 'per kwartaal achteraf, elektronisch (e-factuur)'],
      [/is bepaald: $/, 'geen'],
      [/maximum van $/, '3'],
      [/ondergrens van $/, P({ 2: '€ 1.000.000', 3: '€ 2.500.000', 4: '€ 5.000.000' })],
      [/cyberrisico's voor ten minste $|cyberrisico&#39;s voor ten minste $/, P({ 2: '€ 2.500.000', 3: '€ 5.000.000', 4: '€ 10.000.000' })],
      [/per overtreding|boete van $|boete opleggen van $/, '€ 25.000'],
      [/per gebeurtenis, of $|of $/, '10%'],
      [/meldt dit ten minste $/, '30'],
      [/ten minste $/, '12'],
      [/prijsverhoging boven $/, '3%'],
      [/inschrijver mag op $/, '2'],
      [/of ten minste $/, '3'],
      [/SEAL-$/, null],
      [/gewicht van $/, '20%'],
      [/uiterlijk $/, '10 werkdagen'],
      [/proefmigratie van $/, 'een representatieve set van ten minste 10% van de Gegevens'],
      [/Meetmethode: $/, 'externe monitoring die Opdrachtgever zelf kan inzien'],
      [/genoemde: $/, 'geen'],
      [/Helpdesk: $/, 'werkdagen 8.00 tot 18.00 uur'],
      [/Storingsdienst: $/, '24 uur per dag, 7 dagen per week'],
      [/Rapportage: $/, 'maandelijks'],
      [/niveau 0: $/, 'versleuteld transport, toegangsbeheer, logging, patchbeheer'],
      [/elk jaar op $/, '1 januari'],
      [/afgelopen $/, '12']
    ];
    return String(t).replace(/(SEAL-)?\[(?:INVULLEN|CONTROLEREN)(?::\s*([^\]]*))?\]/g, function (m, seal, label, pos, heel) {
      label = label || '';
      var voor = heel.slice(Math.max(0, pos - 120), pos).replace(/\u0001\d+\u0001|\u0002/g, '') + (seal || '');
      if (seal) {
        if (/startniveau/.test(label)) return 'SEAL-' + n;
        if (/doelniveau/.test(label)) return 'SEAL-' + Math.min(4, Math.max(streef || n, n + 1));
      }
      if (/datum/.test(label) && /uiterlijk op $/.test(voor)) return (seal || '') + datumOver(24);
      if (/^CONTROLEREN/.test(m.replace(/^SEAL-/, '').slice(1))) return m;
      var mv = /voorstel (\d+)/.exec(label); if (mv) return (seal || '') + mv[1];
      for (var i = 0; i < REGELS.length; i++) {
        var r = REGELS[i];
        if (r[1] === null) continue;
        var w = r[0].exec(voor) || r[0].exec(label);
        if (w) return (seal || '') + metEenheid(typeof r[1] === 'function' ? r[1](w) : r[1], label, heel.slice(pos + m.length));
      }
      return m;
    });
  }
  function hoofdstukken(eisen) {
    var volg = [], per = {};
    eisen.forEach(function (e) { if (!per[e.hoofdstuk]) { per[e.hoofdstuk] = []; volg.push(e.hoofdstuk); } per[e.hoofdstuk].push(e); });
    return volg.map(function (h) { return { naam: h === 'Specifiek voor deze tendersoort' ? 'Bijzondere bepalingen' : h, eisen: per[h] }; });
  }

  // ---------------------------------------------------------------- bonus
  // C2: drie domeinen van het DACC Volwassenheidsmodel (openbaar bekend); koppeling aan eis-ids en klassen zijn aannames van het team.
  var VOLWASSEN = {
    verwacht: { 2: 'midden', 3: 'hoog', 4: 'hoog' },
    domeinen: [
      { naam: 'Strategie en bedrijfsvoering', eisen: ['exitplan-1', 'exitplan-3', 'bijlage-f', 'backup', 'beschikbaarheid', 'groeipad-seal', 'soc-continuiteit-zorg', 'ict-escrow'],
        advies: 'Leg vóór gunning vast wie het exitplan bezit en oefent; plan de jaarlijkse herijking in de eigen jaarcyclus.' },
      { naam: 'Technologie', eisen: ['exit-portabiliteit', 'ict-exit-data-act', 'ict-open-standaarden', 'dataoverdracht', 'locatie-1', 'locatie-2', 'locatie-4', 'versleuteling-2', 'versleuteling-3', 'soc-istandaarden'],
        advies: 'Toets bij de oplevering of een proefexport echt in te lezen is bij een ander pakket of in eigen beheer.' },
      { naam: 'Leveranciersmanagement', eisen: ['subverwerkers-1', 'subverwerkers-2', 'ict-subverwerkers', 'bijlage-d', 'keten-3', 'keten-4', 'ketenafhankelijkheid-laag', 'zeggenschap', 'jurisdictie-2', 'jurisdictie-3', 'buitenlandse-bevelen', 'sanctiebestendigheid', 'audit-1', 'audit-2', 'audit-4', 'bewijs-actueel', 'combinatievorming'],
        advies: 'Wijs een contractmanager aan die de meldingen over subverwerkers, zeggenschap en bewijs echt leest en opvolgt.' }
    ]
  };
  // C3: eisen die ertoe doen als meerdere organisaties samen inkopen of één dienst delen.
  var SAMEN = /exit|portabiliteit|dataoverdracht|combinatievorming|percelen|subverwerk|zeggenschap|open-standaard/;

  function register(state, s) {
    if (!CS.register) return null;
    try {
      return CS.register.rapportages(CS.register.maak({
        context: { organisatie: opdrachtgever(state), tendersoort: aankoop(state).tender, naam: aankoop(state).naam || tenderLabel(state) },
        profiel: { niveau: s.niveau.eis, voorstel: s.niveau.voorgesteld, onderbouwing: s.niveau.afwijkt ? s.niveau.reden + ' (' + s.niveau.wie + ')' : '' },
        eisen: s.eisen.filter(function (e) { return !e.ts; }).map(function (e) { return { id: e.id, regel: 'gekozen', eis: e.titel, bron: e.bron, reden: e.reden }; }),
        kantoor: [], nu: '2026-12-10T00:00:00Z'
      }));
    } catch (e) { return null; }
  }

  var BETEKENIS = {
    2: 'De gegevens en het beheer vallen onder Europees recht. Een partij van buiten Europa kan de dienst niet volledig beheersen.',
    3: 'Gegevens, sleutels en beheer zijn in Europese handen. Een buitenlandse overheid kan de leverancier niet dwingen om erbij te komen of de dienst uit te zetten.',
    4: 'De hele dienst, van techniek tot beheer, is in Europese handen en blijft werken als de verbinding met landen buiten Europa wegvalt.'
  };
  var SOORTLABEL = { openbaar: 'Openbare gegevens', wettelijk: 'Door wet gebonden gegevens', persoonsgegevens: 'Persoonsgegevens',
    identificatienummer: 'BSN of ander identificatienummer', bijzonder: 'Bijzondere persoonsgegevens', staatsgeheim: 'Staatsgeheimen' };

  // ---------------------------------------------------------------- rapport (scherm, print en Word)
  // Kandidaten voor "Misschien relevant": eisen voor een hoger SEAL-niveau (geven extra punten bij de gunning) en eisen
  // van een verwante soort inkoop (zelfde familie, bijvoorbeeld ict-). Eigen heuristiek van het team; de ambtenaar beslist.
  // Wat de opdracht per eis vraagt (docs/challenge-brief.md par. 11): het type, de wettelijke ondergrens, bewijs en bewijsmoment
  // en een notitie over proportionaliteit. Type en bewijs komen uit de database; het bewijsmoment leiden wij af (eigen regel).
  var VORM = { contract: 'Contractbepaling (geldt tijdens de overeenkomst)', pve: 'Eis in het Programma van Eisen (knock-out)', geschiktheid: 'Geschiktheidseis (voldoet of voldoet niet)', gunning: 'Gunningscriterium (levert punten op)' };
  function bewijsVan(e) {
    var b = lijst(e.tekst).filter(function (t) { return /^Bewijs/.test(t); })[0] || '';
    var moment = /bij inschrijving/i.test(b) || e.vorm === 'geschiktheid' || e.vorm === 'gunning' ? 'bij inschrijving'
      : /jaarlijks/i.test(b) ? 'jaarlijks tijdens de overeenkomst' : /vooraf|voor de start|voor het begin/i.test(b) ? 'vóór de start van de dienst'
      : e.vorm === 'pve' ? 'bij inschrijving (verklaring), toets na voorlopige gunning' : 'tijdens de overeenkomst, op verzoek';
    return { tekst: b.replace(/^Bewijs:\s*/, ''), moment: moment };
  }
  // ---------------------------------------------------------------- gelezen tenders (Octavians downloads, PR 66)
  // CS.tenderDocumenten: per onderwerp hoeveel van de gelezen TenderNed-tenders het regelen en welke eisen van ons het dekken.
  // Per eis nemen we het meest specifieke onderwerp (kortste lijst eisen). Geen taalmodel: vaste zoekpatronen (Back-end).
  var TD = null, HUIDIG_TENDER = '';
  function td() {
    var d = root.CS && CS.tenderDocumenten; if (!d || !d.dekking) return null;
    if (TD) return TD;
    TD = { meta: d.meta || {}, themas: {}, perEis: {}, tenders: [] };
    Object.keys(d.perSoort || {}).forEach(function (k) { var t = d.perSoort[k]; if (t && t.tender) TD.tenders.push(Object.assign({ soort: k }, t)); });
    lijst(d.dekking).forEach(function (x) {
      var eisen = String(x['onze-eisen'] || '').split(/\s+/).filter(Boolean);
      TD.themas[x.thema] = { id: x.thema, naam: x.naam, n: x.tenders, status: x.status, eisen: eisen };
      eisen.forEach(function (id) { var o = TD.perEis[id]; if (!o || eisen.length < TD.themas[o].eisen.length || (eisen.length === TD.themas[o].eisen.length && x.tenders > TD.themas[o].n)) TD.perEis[id] = x.thema; });
    });
    return TD;
  }
  function tendersMet(thema) { var d = td(); return d ? d.tenders.filter(function (t) { return lijst(t.themas).indexOf(thema) >= 0; }) : []; }
  function tenderLink(t) { return '<a href="' + esc(t.url) + '" target="_blank" rel="noopener">' + esc(t.titel) + ', ' + esc(t.organisatie) + ' (TenderNed ' + esc(t.tender) + ')</a>'; }
  function voorbeeldTender(thema) {
    var l = tendersMet(thema); if (!l.length) return null;
    return l.filter(function (t) { return t.soort === HUIDIG_TENDER; })[0] || l.filter(function (t) { return String(t.soort).split('-')[0] === String(HUIDIG_TENDER).split('-')[0]; })[0] || l[0];
  }
  function tenderFeit(e) {
    var d = td(); if (!d) return '';
    var th = d.themas[d.perEis[e.id]]; if (!th || !th.n) return '';
    var vb = voorbeeldTender(th.id);
    return '<span class="r-tenders"><strong>In gelezen tenders:</strong> ' + th.n + ' van de ' + (d.meta.tenders || d.tenders.length) + ' tenders regelen dit (' + esc(th.naam) + ')' + (vb ? ', bijvoorbeeld ' + tenderLink(vb) : '') + '.</span>';
  }
  function tenderVergelijking(s) {
    var d = td(); if (!d) return '';
    var gekozen = {}; s.eisen.forEach(function (e) { gekozen[e.id] = e; });
    var rijen = Object.keys(d.themas).map(function (k) { return d.themas[k]; }).filter(function (t) { return t.n > 0; }).sort(function (a, b) { return b.n - a.n; });
    var STATUS = { deels: 'deels', gat: 'nog niet', 'zelden, niet gedekt': 'nog niet' };
    var inContract = function (t) { var g = t.eisen.filter(function (id) { return gekozen[id]; }); return g.filter(function (id) { return d.perEis[id] === t.id; }).concat(g.filter(function (id) { return d.perEis[id] !== t.id; })); };
    var eigen = d.tenders.filter(function (t) { return t.soort === HUIDIG_TENDER; })[0];
    var geregeld = rijen.filter(function (t) { return inContract(t).length && !STATUS[t.status]; }).length;
    var open = rijen.filter(function (t) { return STATUS[t.status] || !inContract(t).length; });
    return '<h2>Vergeleken met ' + (d.meta.tenders || d.tenders.length) + ' echte tenders</h2><p>We lazen ' + (d.meta.documenten || '') + ' documenten (programma van eisen, leidraad, conceptovereenkomst) van ' + (d.meta.tenders || d.tenders.length) +
      ' recente tenders op TenderNed, één per soort inkoop. Per onderwerp staat hoeveel tenders het regelen en of dit contract het regelt. ' + geregeld + ' van de ' + rijen.length + ' onderwerpen staan in dit contract. Wat hier nog niet of deels staat, beoordeelt de jurist. ' + (function () { var n = lijst((CS.selectieregels || {}).eisen).filter(function (e) { return /^tender-/.test(e.id); }).length; return n ? n + ' eisen komen uit deze gelezen tenders; een jurist toetst ze voordat ze definitief worden.' : ''; })() +
      (eigen ? ' Gelezen tender van dezelfde soort: ' + tenderLink(eigen) + '. Bij elk artikel hieronder staat in hoeveel tenders het onderwerp voorkomt.' : '') + '</p>' +
      '<ul class="r-tendervgl">' +
      rijen.map(function (t) {
        var g = inContract(t), st = STATUS[t.status] ? (g.length ? 'deels: ' + g.map(function (id) { return gekozen[id].titel; }).slice(0, 2).join(', ') : 'nog niet, jurist beoordeelt') : (g.length ? 'ja: ' + g.map(function (id) { return gekozen[id].titel; }).slice(0, 2).join(', ') : 'niet nodig bij deze inkoop');
        return '<li><strong>' + esc(t.naam) + '</strong> (' + t.n + ' tenders): ' + esc(st) + '</li>';
      }).join('') + '</ul>';
  }
  function eisFeiten(e) {
    if (e.extra) return '';
    var b = bewijsVan(e), m = e.motivering || {}, h = '';
    if (VORM[e.vorm]) h += '<span><strong>Type:</strong> ' + esc(VORM[e.vorm]) + (e.ondergrens ? '. Wettelijke ondergrens: ' + esc(e.ondergrens) : '') + '.</span>';
    h += '<span><strong>Bewijs:</strong> ' + esc(b.tekst || 'geen apart bewijsstuk; de bepaling geldt via het contract.') + ' Moment: ' + esc(b.moment) + '.</span>';
    if (m.afweging || m.conclusie) h += '<span><strong>Proportionaliteit:</strong> ' + esc([m.afweging, m.conclusie].filter(Boolean).join(' ')) + '</span>';
    h += tenderFeit(e);
    return h;
  }
  function misschienRelevant(state, s) {
    var t = String(aankoop(state).tender || ''), fam = t.split('-')[0];
    var opg = {}; ap(state).opgenomen.forEach(function (x) { opg[x.id] = 1; });
    return lijst(s.alleAfvallers).filter(function (a) { return !opg[a.id]; }).map(function (a) {
      var e = eisVan(a.id) || {};
      if (a.groep === 'hoger-niveau') return Object.assign({}, a, { waarom: s.niveau.streef > s.niveau.eis ? 'past bij SEAL-' + s.niveau.streef + ', het niveau dat extra punten geeft bij de gunning.' : 'geeft extra bescherming boven uw niveau.' });
      if (a.groep === 'andere-tendersoort' && fam) {
        var verwant = lijst(e.tendersoorten).filter(function (x) { return x !== t && String(x).split('-')[0] === fam; });
        if (verwant.length) return Object.assign({}, a, { waarom: 'geldt bij verwante inkoop (' + verwant.slice(0, 3).map(function (x) { var ts = lijst(CS.tendersoortenAlle || CS.tendersoorten).filter(function (q) { return q.id === x; })[0]; return ts ? ts.label || ts.naam || x : x; }).join(', ') + ').' });
      }
      return null;
    }).filter(Boolean);
  }
  // Bronvermelding in de schone tender: alleen waarde en brontitel, zonder namen, redenen of waarden zonder bron.
  function schoneBronHtml(state, e) {
    var regels = [];
    CS.openPlekken.waarden(state, [e]).forEach(function (w) {
      if (w.positie < 0 || !w.bron) return;
      var titel = esc(w.bron.titel) + (w.bron.plaats ? ', ' + esc(w.bron.plaats) : '');
      var r = '„' + esc(w.waarde) + '” (' + (/^https?:\/\//i.test(w.bron.url || '') ? '<a href="' + esc(w.bron.url) + '" target="_blank" rel="noopener">' + titel + '</a>' : titel) + ')';
      if (regels.indexOf(r) < 0) regels.push(r);
    });
    return regels.length ? '<p class="r-klein op-bron">Waarde uit bronnen: ' + regels.join('; ') + '.</p>' : '';
  }
  function html(state, metTekst, opties) {
    var knoppen = !!(opties && opties.knoppen) && !metTekst;
    var s = selectie(state, opties);
    if (!s) return '';
    var v = s.niveau, hs = huisstijl(state);
    var vast = s.eisen.filter(function (e) { return !e.ts; }), nTs = s.eisen.length - vast.length;
    HUIDIG_TENDER = String(aankoop(state).tender || '');
    var datum = new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
    var h = '<article class="e-rapport" style="--accent:#' + hs.kleur + ';--accent2:#' + hs.kleur2 + (hs.web ? ';font-family:' + esc(hs.web) : '') + (hs.webKop ? ';--kopletter:' + esc(hs.webKop) : '') + '">' +
      '<header class="r-kop"><div class="r-org">' + (hs.logo ? '<img class="r-logo" src="' + hs.logo.svg + '" alt="Logo ' + esc(hs.naam) + '">' : '<span class="r-logovak" aria-hidden="true"></span>') + (hs.logo && hs.logo.naamInLogo ? '<span class="sr-only">' + esc(opdrachtgever(state)) + '</span>' : esc(opdrachtgever(state))) + '</div><div class="r-stempel concept">Concept</div></header>' +
      '<h1>Beschermingsniveau en eisen</h1><p class="r-sub">' + esc(aankoop(state).naam || tenderLabel(state)) + ' &middot; ' + esc(datum) + (aankoop(state).cpv ? ' &middot; CPV ' + esc(aankoop(state).cpv) : '') + '</p>' +
      (s.geenIct ? '<section class="r-uitkomst"><div class="r-getal"><small>SEAL</small>&ndash;</div><div><p><strong>Geen SEAL-niveau nodig: u koopt geen ICT-dienst in.</strong></p><p>De leverancier bewaart of beheert geen gegevens voor u. Alleen de algemene eisen en de eisen voor persoonsgegevens gelden.</p>' :
      '<section class="r-uitkomst"><div class="r-getal"><small>SEAL</small>' + v.eis + '</div><div><p><strong>Uw contract vraagt SEAL-niveau ' + v.eis + '.</strong>' +
      (v.streef > v.eis ? ' Een aanbieder die SEAL-' + v.streef + ' haalt, krijgt extra punten bij de gunning.' : '') + '</p><p>' + esc(BETEKENIS[v.eis] || '') + '</p>' + (v.afwijkt ? '<p><strong>Voorgesteld niveau: SEAL-' + v.voorgesteld + '. Gekozen niveau: SEAL-' + v.eis + '.</strong></p><p>Onderbouwing: ' + esc(v.reden) + ' Gekozen door: ' + esc(v.wie) + '.</p>' : '')) +
      '<p><strong>' + s.eisen.length + ' eisen</strong> in het contract, ' + s.alleAfvallers.length + ' eisen uit de bibliotheek van ' + (vast.length + s.alleAfvallers.length) + ' vallen af met een reden.' + (nTs ? ' Daarvan: ' + nTs + ' tenderspecifiek.' : '') + '</p></div></section>' +
      '<h2>1. Waarom dit niveau</h2><ul>' + (s.geenIct ? ['De soort inkoop (' + tenderLabel(state) + ') is geen ICT-dienst. Krijgt de leverancier toch toegang tot uw systemen of gegevens, kies dan een soort ICT-inkoop.'] : lijst(v.uitleg)).map(function (u) { return '<li>' + esc(u) + '</li>'; }).join('') + '</ul>' +
      '<table class="r-tabel"><tr><th>Soort inkoop</th><td>' + esc(tenderLabel(state)) + '</td></tr><tr><th>Gegevens</th><td>' +
      esc(CS.tenderNiveau.soorten(state).map(function (d) { return SOORTLABEL[d] || d; }).join(', ') || 'geen gegevens opgegeven') + '</td></tr>' +
      (v.afwijkt && !s.geenIct ? '<tr><th>Voorgesteld niveau</th><td>SEAL-' + v.voorgesteld + '</td></tr><tr><th>Gekozen niveau</th><td>SEAL-' + v.eis + '</td></tr><tr><th>Onderbouwing</th><td>' + esc(v.reden) + ' (' + esc(v.wie) + ')</td></tr>' : '') +
      (s.geenIct ? '' : '<tr><th>Matrix</th><td>Kritikaliteit K' + v.K + ', gegevens D' + v.D + (v.V ? ', vervangbaarheid V' + v.V : '') + '. De hoogste telt; SEAL-2 is de ondergrens.</td></tr>') + '</table>' +
      '<p class="r-klein">Niet hoger dan nodig: een hoger niveau kost geld en sluit aanbieders uit. Daarom kiezen wij het niveau dat bij deze inkoop past, niet standaard het hoogste.</p>';
    var zones = ((CS.bijlagen || {}).landingszones || {}).perNiveau || {};
    var past = lijst(zones[v.eis]).filter(function (z) { return z.uitkomst === 'ja'; });
    if (past.length && !s.geenIct) {
      h += '<h2>2. Welke oplossingen passen</h2><p>Soorten oplossingen die bij SEAL-' + v.eis + ' passen zonder uitzonderingsbesluit (landingsplaatsen per SVB-profiel):</p><ul>' +
        past.map(function (z) { return '<li>' + esc(z.naam) + '</li>'; }).join('') + '</ul>' +
        '<p class="r-klein">Dit gaat over soorten aanbieders, niet over een merk. Past geen enkele aanbieder alleen, dan mag een combinatie of consortium inschrijven.</p>';
    }
    // Opbouw zoals een echte conceptovereenkomst op TenderNed (Den Haag e-depot 210162): doorlopend genummerde
    // artikelen, leden 3.1, 3.2, volledige tekst. De verantwoording (waarom, bron) staat er in een echte tender niet;
    // hier staat die per artikel in een apart grijs vak (wens Octavian 10 dec: het moet juist op een echte tender lijken).
    if (!s.geenIct) h += tenderVergelijking(s);
    var artNr = 0, nrVan = {};
    h += '<h2>3. De eisen (' + s.eisen.length + ')</h2><p class="r-klein">Zo staan de eisen in de conceptovereenkomst. Het grijze vak onder elk artikel is de verantwoording: die staat niet in de tender zelf.</p>' + hoofdstukken(s.eisen).map(function (g) {
      var bijlage = g.naam === 'Bijlage';
      return '<h3>' + esc(bijlage ? 'Bijlagen bij het contract' : g.naam) + '</h3><div class="r-eisen r-artikelen' + (bijlage ? ' r-bijlagen' : '') + '">' + g.eisen.map(function (e) {
        var leden = lijst(e.tekst);
        var nr = bijlage ? '' : String(++artNr); if (nr) nrVan[e.id] = nr;
        var kop = bijlage ? esc(e.titel) : 'Artikel ' + nr + ': ' + esc(e.titel);
        var tekst = (leden.length ? '<table class="r-leden">' + leden.map(function (p, i) {
          return '<tr><td class="r-lidnr">' + (bijlage ? '' : (leden.length > 1 ? nr + '.' + (i + 1) : nr + '.1')) + '</td><td>' + esc(e.ts ? p : lidTekst(e, i, p, state, v)) + '</td></tr>';
        }).join('') + '</table>' : '') + (CS.openPlekken && !e.ts ? (metTekst ? schoneBronHtml(state, e) : CS.openPlekken.bronHtml(state, e)) : '');
        return '<div class="r-artikel" id="r-art-' + esc(e.id) + '"><p class="r-artkop"><strong>' + kop + '</strong>' + (e.wettelijk ? ' <em>(wettelijk verplicht)</em>' : '') + (e.extra ? ' <em>(toegevoegd)</em>' : '') + (e.aangepast ? ' <em>(tekst aangepast)</em>' : '') + (e.opgenomen ? ' <em>(opgenomen uit de aanbevelingen)</em>' : '') + '</p>' + tekst +
          (metTekst ? '' : e.ts ? CS.tenderspecifiek.verantwHtml(state, e) : '<div class="r-verantw"><span class="r-reden"><strong>Waarom:</strong> ' + esc(e.reden || '') + '</span>' + eisFeiten(e) +
          (e.aangepast ? '<span><strong>Aangepast:</strong> ' + esc(SOORTEN[e.aangepast.soort] || '') + '. ' + esc(e.aangepast.reden) + ' (' + esc(wieTekst(e.aangepast.door)) + ', ' + esc(e.aangepast.datum || '') + ')</span>' : '') +
          (e.opgenomen ? '<span><strong>Eerst niet gekozen:</strong> ' + esc(e.nietGekozenOmdat || '') + ' Opgenomen door ' + esc(wieTekst(e.opgenomen.door)) + '.</span>' : '') +
          '<span class="r-bron"><strong>Bron:</strong> ' + bronHtml(e.id, e.bron) + '</span></div>') +
          (knoppen && CS.aftekenen ? CS.aftekenen.eisHtml(state, e) : '') + (knoppen && !e.ts ? '<div class="er-artknoppen print-verberg">' + (e.extra || e.opgenomen ? terugKnop(e.id) : eisKnop(e, v.eis, 'er-r-' + e.id) + (e.aangepast ? terugKnop(e.id) : '')) + '</div>' : '') + '</div>';
      }).join('') + '</div>';
    }).join('') + (CS.openPlekken && !metTekst ? CS.openPlekken.bijlageHtml(state, s.eisen.filter(function (x) { return !x.ts; })) : '') + (knoppen ? toevoegHtml() : '');
    if (CS.tenderspecifiek && !metTekst) h += CS.tenderspecifiek.openRegel(state) + (knoppen ? CS.tenderspecifiek.vakHtml(state) : '');
    // 4. Alle eisen uit de database die niet zijn gekozen, met reden, plus een lijst "Misschien relevant" waaruit de ambtenaar zelf kiest.
    var nietGekozen = s.alleAfvallers;
    if (nietGekozen.length) {
      var GROEP = { 'weggehaald': 'Weggehaald door de organisatie, met reden', 'geen-ict': 'Niet nodig omdat u geen ICT-dienst inkoopt', 'vervangen': 'Vervangen door een strengere variant van dezelfde eis',
        'hoger-niveau': 'Pas nodig bij een hoger SEAL-niveau', 'andere-tendersoort': 'Hoort bij een andere soort inkoop' }, per = {}, volg = [];
      var VOLG = ['weggehaald', 'geen-ict', 'hoger-niveau', 'vervangen', 'andere-tendersoort'];
      nietGekozen.forEach(function (a) { var g = a.groep || 'overig'; if (!per[g]) { per[g] = []; volg.push(g); } per[g].push(a); });
      volg.sort(function (x, y) { return (VOLG.indexOf(x) + 99) % 99 - (VOLG.indexOf(y) + 99) % 99; });
      var mr = misschienRelevant(state, s);
      h += '<details class="r-sectie" id="r-niet-gekozen"><summary><h2>4. Eisen uit de database die niet zijn gekozen (' + nietGekozen.length + ')</h2></summary><div class="r-sectie__inhoud"><p>De database heeft ' + (vast.length + nietGekozen.length) + ' eisen. Elke eis die niet in het contract staat, staat hieronder met de reden en de bron.</p>';
      if (mr.length) {
        h += '<h3>Misschien relevant: u kiest zelf (' + mr.length + ')</h3><p class="r-klein">Deze eisen zijn niet automatisch gekozen, maar kunnen bij uw inkoop passen. Het systeem beslist dit niet: u kiest. Een opgenomen eis komt als artikel in het contract.</p><ul class="r-afvallers r-misschien">' +
          mr.map(function (a) { return '<li><strong class="r-afv-titel">' + esc(a.titel) + '</strong><span class="r-afv-reden"><strong>Waarom misschien:</strong> ' + esc(a.waarom) + '</span><span class="r-afv-reden"><strong>Waarom niet gekozen:</strong> ' + esc(a.reden || '') + '</span>' +
            (knoppen ? ' <button type="button" class="knop knop--secundair knop--klein print-verberg" data-actie="er-opnemen" data-id="' + esc(a.id) + '">Opnemen in contract</button>' : '') + '</li>'; }).join('') + '</ul>';
      }
      h += volg.map(function (g) {
          if (g === 'geen-ict') return '<h3>' + esc(GROEP[g]) + ' (' + per[g].length + ')</h3><p class="r-klein">De leverancier bewaart en beheert geen gegevens voor u. Daarom vervallen: ' +
            esc(per[g].map(function (a) { return a.titel; }).join(', ')) + '.</p>';
          return '<h3>' + esc(GROEP[g] || (g.charAt(0).toUpperCase() + g.slice(1).replace(/-/g, ' '))) + ' (' + per[g].length + ')</h3><ul class="r-afvallers">' +
            per[g].map(function (a) {
              var inhoud = '<span class="r-afv-reden"><strong>Reden:</strong> ' + esc(a.reden || '') + '</span>' +
                (lijst(a.vervangenDoorAlle).length ? '<span class="r-afv-reden r-opvolger"><strong>Strengere variant in dit contract:</strong> ' + lijst(a.vervangenDoorAlle).map(function (o) {
                  var t = (nrVan[o.id] ? 'Artikel ' + nrVan[o.id] + ': ' : '') + esc(o.titel);
                  return nrVan[o.id] ? '<a href="#r-art-' + esc(o.id) + '">' + t + '</a>' : t; }).join('; ') + '</span>' : '') +
                (a.bron ? '<span class="r-afv-reden r-bron"><strong>Bron van de eis:</strong> ' + bronHtml(a.id, a.bron) + '</span>' : '');
              // Bij de SEAL-groepen is de reden uitklapbaar (wens Octavian 10 dec 08:16); bij printen gaat hij open.
              if (g === 'hoger-niveau' || g === 'vervangen') return '<li><details class="r-reden-uitklap"' + (knoppen ? '' : ' open') + '><summary><strong class="r-afv-titel">' + esc(a.titel) + '</strong>' + (g === 'vervangen' && lijst(a.vervangenDoorAlle).some(function (o) { return nrVan[o.id]; }) ? ' <span class="r-klein">(strengere variant: ' + lijst(a.vervangenDoorAlle).filter(function (o) { return nrVan[o.id]; }).map(function (o) { return 'Artikel ' + nrVan[o.id]; }).join(' en ') + ')</span>' : '') + '</summary>' + inhoud + '</details></li>';
              return '<li><strong class="r-afv-titel">' + esc(a.titel) + '</strong>' + inhoud + (knoppen && g === 'weggehaald' ? terugKnop(a.id) : '') + '</li>'; }).join('') + '</ul>';
        }).join('');
      h += svbNietGekozenHtml(s);
      h += '</div></details>';
    }
    h += aanpasHtml(state);
    var reg = register(state, s);
    if (reg && CS.register.KADERS) {
      h += '<h2>Verantwoording I. Eén keer vastleggen, per wet verantwoorden</h2><p class="r-klein">Dezelfde vastlegging dient voor elke verantwoording. Of een wet voor uw organisatie geldt, beoordeelt de jurist.</p><table class="r-tabel r-rijen"><tr><th>Kader</th><th>Eisen</th><th>Geldt</th></tr>' +
        CS.register.KADERS.map(function (kd) {
          var a = (reg[kd.id] || {}).aantallen || {};
          return '<tr><td>' + esc(kd.titel) + '</td><td>' + (a.maatregel || 0) + '</td><td>' + esc(kd.geldt) + '</td></tr>';
        }).join('') + '</table>';
    }
    var gekozen = {}; s.eisen.forEach(function (e) { gekozen[e.id] = true; });
    if (!s.geenIct) h += '<h2>Verantwoording II. Koppeling met het Volwassenheidsmodel Digitale Autonomie</h2><p class="r-klein">Het model van het DACC kijkt naar het proces; deze eisen gaan over het systeem. Een proces dat op SEAL-' + v.eis +
      ' leunt, heeft per domein minstens volwassenheid "' + (VOLWASSEN.verwacht[v.eis] || 'midden') + '" nodig (aanname van het team).</p><table class="r-tabel r-rijen"><tr><th>Domein</th><th>Eisen in dit contract</th><th>Advies voor de organisatie</th></tr>' +
      VOLWASSEN.domeinen.map(function (d) {
        var n = d.eisen.filter(function (id) { return gekozen[id]; }).length;
        return '<tr><td>' + esc(d.naam) + '</td><td>' + n + '</td><td>' + esc(d.advies) + '</td></tr>';
      }).join('') + '</table>';
    var samen = s.eisen.filter(function (e) { return SAMEN.test(e.id); });
    h += '<h2>Verantwoording III. Samen inkopen met andere organisaties</h2><p class="r-klein">Kopen meerdere organisaties samen in, stel dan het niveau één keer vast met de onboarding (meerdere beoordelaars, overeenstemming, één indeling). Het hoogste niveau van de deelnemers telt. Deze eisen regelen dat elke deelnemer zelf kan uitstappen en de keten kan zien:</p><ul class="r-klein">' +
      samen.map(function (e) { return '<li>' + esc(e.titel) + '</li>'; }).join('') + '</ul>';
    var lv = (CS.bijlagen || {}).levensvatbaarheid;
    if (lv) h += '<h2>Verantwoording IV. Overweegt u open source?</h2><p class="r-klein">Toets dan of het project levensvatbaar is. Vaste drempels, aanname van het team:</p><ul class="r-klein">' +
      lijst(lv.regels).map(function (r) { return '<li><strong>' + esc(r.naam) + '.</strong> ' + esc(r.waarom) + '</li>'; }).join('') + '</ul>';
    h += '<footer class="r-voet"><p><strong>Verantwoordelijk:</strong> ______________________ (naam, functie). Handtekening: ______________________</p>' +
      '<p>Dit rapport is gemaakt met vaste rekenregels. Geen taalmodel beslist over niveau of eisen; de regels staan leesbaar in contracten/regels/selectie.yaml en seal-formule/matrix-k-d.yaml, de eisen met hun openbare bronnen in de eisendatabase (database/eisen.sqlite en database/csv).' + (hs.sjabloon && !s.geenIct ? ' Het basissjabloon in deze opmaak: ' + esc(hs.sjabloon) + v.eis + '.docx.' : '') + (nTs ? ' De eisen onder ' + CS.tenderspecifiek.HOOFDSTUK + ' zijn voorgesteld door een taalmodel en door de ambtenaar aangenomen; niveau en vaste eisen komen uit de rekenregels.' : '') + ' De eisen zijn een voorstel van het team en nog niet getoetst door een jurist. Geen juridisch advies.</p><p class="r-demo">' + esc(demoRegel(state)) + '</p></footer></article>';
    return h;
  }

  // ---------------------------------------------------------------- Word-contract in huisstijl (CS.docx uit PR 40)
  function docxBytes(state, soort) {
    var s = selectie(state); if (!s || !CS.docx) return null;
    var hs = huisstijl(state), wie = opdrachtgever(state), naam = aankoop(state).naam || tenderLabel(state);
    var p = function (t, b) { return { soort: 'p', runs: [{ t: t, b: !!b }] }; };
    naam = String(naam).replace(/^Voorbeeld:\s*/, '');
    var voor = ['Concept Overeenkomst ' + naam, 'Looptijd: 4 jaar, met verlengopties', wie, '-', '[in te vullen door Leverancier]'].map(function (r, i) {
      return { soort: 'voorblad', voor: i === 0 ? 2400 : 0, runs: [{ t: r, b: i === 0, sz: i === 0 ? 48 : 28, kleur: i === 0 ? hs.kleur : '333333' }] };
    });
    voor.push({ soort: 'voorblad', voor: 2400, runs: [{ t: demoRegel(state), sz: 18, kleur: '888888' }] }, { soort: 'pagina' },
      { soort: 'h2', runs: [{ t: 'Partijen' }] },
      p('1. ' + vulStandaard(hs.partij || (wie + ', gevestigd te [INVULLEN: adres], te dezen rechtsgeldig vertegenwoordigd door [INVULLEN: functie, naam], daartoe bevoegd, hierna te noemen: "Opdrachtgever";'), state, s.niveau)),
      p('2. [naam Leverancier], statutair gevestigd te [plaats], ingeschreven bij de Kamer van Koophandel onder nummer [KvK-nummer], hierna te noemen: Leverancier (in te vullen door Leverancier bij inschrijving);'),
      p('Op deze overeenkomst zijn van toepassing: ' + hs.voorwaarden + '. De eisen hieronder gaan voor als zij strenger zijn.'),
      p(s.geenIct ? 'Beschermingsniveau: geen SEAL-niveau nodig, want de opdracht omvat geen ICT-dienst. De onderbouwing en de eisen staan hieronder.' : 'Beschermingsniveau: SEAL ' + s.niveau.eis + (s.niveau.afwijkt ? ' (voorgesteld: SEAL ' + s.niveau.voorgesteld + '; gekozen door ' + s.niveau.wie + ': ' + s.niveau.reden + ')' : '') + '. De onderbouwing en de volledige eisen staan hieronder.', true), { soort: 'pagina' });
    // Opmaak naar een echte conceptovereenkomst van de organisatie (js/contractopmaak.js), als die er is.
    var niveauZin = s.geenIct ? 'de opdracht geen ICT-dienst omvat, zodat geen SEAL-niveau nodig is;' : 'de gegevens en de dienst zijn ingedeeld op SEAL-niveau ' + s.niveau.eis + ' van het EU Cloud Sovereignty Framework' + (s.niveau.streef > s.niveau.eis ? ', met extra punten bij de gunning voor SEAL-' + s.niveau.streef : '') + ';';
    var datumNu = new Date().toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric' });
    var om = CS.contractOpmaak && CS.contractOpmaak.voor(hs.naam, { wie: wie, kort: orgKort(state), naam: naam, datum: datumNu, kleur: hs.kleur,
      kenmerk: CS.contractOpmaak.kenmerk(orgKort(state), naam, new Date().getFullYear()), niveauZin: niveauZin, tekstSz: hs.zet ? Math.round(hs.zet.grootte * 2) : 18, voorwaarden: String(hs.voorwaarden || '').replace(/\.$/, ''), demoRegel: demoRegel(state) });
    if (om) {
      var slotregel = p(s.geenIct ? 'Op deze Overeenkomst is geen SEAL-niveau van toepassing, omdat de opdracht geen ICT-dienst omvat.' : 'Op deze Overeenkomst is beschermingsniveau SEAL-' + s.niveau.eis + ' van het EU Cloud Sovereignty Framework van toepassing. De bepalingen hieronder gaan voor als zij strenger zijn dan de algemene voorwaarden.', true);
      var bronregel = { soort: 'klein', runs: [{ t: 'Opmaak nagebouwd naar: ' + om.bron.label + ', ' + om.bron.url }] };
      return CS.docx.maak({ titel: 'Overeenkomst ' + naam, organisatie: wie, logo: hs.logo, zet: hs.zet, voorbladMidden: true, watermerk: true, kopLinks: om.kopLinks, kopRegel2: om.kopRegel2, kleur: hs.kleur, kleur2: hs.kleur2, lettertype: hs.font, lettertypeKop: hs.font,
        voetregels: om.voetregels, status: 'Concept', demo: true,
        blokken: [{ soort: 'logo', hoogte: 2.4 }].concat(metCpv(om.voor, state, hs.zet), [slotregel], CS.docx.vanHtml(inhoudVoor(state, soort)), om.na) });
    }
    var na = [{ soort: 'h2', runs: [{ t: 'Ondertekening' }] }, p('Aldus overeengekomen en in tweevoud ondertekend,'),
      p((huisstijl(state).plaats || orgKort(state)) + ', ..................          ..................., ..................'), p('[naam en functie ondertekenaar]          [naam en functie Leverancier]')];
    return CS.docx.maak({ titel: 'Overeenkomst ' + naam, organisatie: wie, logo: hs.logo, zet: hs.zet, voorbladMidden: true, watermerk: true, kleur: hs.kleur, kleur2: hs.kleur2, lettertype: hs.font, lettertypeKop: hs.font,
      voetregels: ['Paraaf Opdrachtgever:            Paraaf Leverancier:', demoRegel(state)], status: 'Concept', demo: true,
      blokken: [{ soort: 'logo', hoogte: 2.4 }].concat(metCpv(voor, state, hs.zet), CS.docx.vanHtml(inhoudVoor(state, soort)), na) });
  }


  // ---- Downloads voor de ambtenaar en de jurist (wens Octavian 10 dec) ----
  // soort: 'schoon' = alleen de artikelen (de tender zoals die de markt op gaat); 'motivering' = alles, met per eis waarom, bron,
  // SVB-maatregelen van het ATLAS-profiel die geen contracteis zijn, met reden (besluit Octavian 9 dec 22:31: SVB altijd in de eisen,
  // of zichtbaar waarom niet). Bron: CS.sjabloonTeksten.svbMaatregelen (generator/maak.py, koppeling.py).
  function svbNietGekozenHtml(s) {
    var st = root.CS && root.CS.sjabloonTeksten; if (!st || !st.svbMaatregelen || s.geenIct) return '';
    var n = 'seal' + s.niveau.eis, alle = st.svbMaatregelen.filter(function (m) { return m.niveaus.indexOf(n) >= 0; });
    var niet = alle.filter(function (m) { return m.redenNietOpgenomen; });
    if (!alle.length) return '';
    var NAAM = { 'eigen-organisatie': 'Regelt uw organisatie zelf (geen contractbepaling)', 'geschiktheid': 'Hoort bij de selectie van leveranciers (geschiktheid)',
      'gunning': 'Hoort bij de gunning', 'pve': 'Hoort in het programma van eisen', 'nvt-scope': 'Niet van toepassing' }, per = {}, volg = [];
    niet.forEach(function (m) { if (!per[m.bestemming]) { per[m.bestemming] = []; volg.push(m.bestemming); } per[m.bestemming].push(m); });
    var h = '<h3>SVB-maatregelen van SEAL-' + s.niveau.eis + ' die geen contracteis zijn (' + niet.length + ' van ' + alle.length + ')</h3><p class="r-klein">De andere ' + (alle.length - niet.length) +
      ' maatregelen uit de SVB-maatregelenbibliotheek (concept) zijn de bron van een eis in de database; of die eis in dit contract staat, ziet u bij hoofdstuk 3 en hierboven.</p>';
    return h + volg.map(function (b) {
      return '<h4>' + esc(NAAM[b] || b) + ' (' + per[b].length + ')</h4><ul class="r-afvallers">' + per[b].map(function (m) {
        return '<li><strong class="r-afv-titel">' + esc(m.id + ' ' + m.titel) + '</strong><span class="r-afv-reden"><strong>Reden:</strong> ' + esc(m.redenNietOpgenomen) + '</span></li>'; }).join('') + '</ul>';
    }).join('');
  }

  // bewijs en proportionaliteit en de eisen die niet gekozen zijn met reden; leeg = zoals voorheen.
  function inhoudVoor(state, soort) {
    if (soort === 'motivering') {
      // Zoals een echte tender: eerst de bepalingen (met per artikel de toelichting voor de jurist), daarna de toelichting.
      // De vergelijking met gelezen tenders hoort niet in het contract (wens Octavian 10 dec 13:12); die staat in het rapport.
      var rl = String(aankoop(state).richtlijnen || '').trim(), vol = html(state, false);
      var i1 = vol.indexOf('<h2>1. '), i3 = vol.indexOf('<h2>3. De eisen'), iv = vol.indexOf('<h2>Vergeleken met ');
      var i4 = vol.indexOf('<details class="r-sectie" id="r-niet-gekozen"'); if (i4 < 0) i4 = vol.indexOf('<h2>Verantwoording'); if (i4 < 0) i4 = vol.indexOf('<footer');
      if (i1 < 0 || i3 < 0 || i4 < 0) return (rl ? '<h2>Richtlijnen van de opdrachtgever</h2><p>' + esc(rl) + '</p>' : '') + vol;
      var art = vol.slice(i3, i4).replace(/^<h2>[^<]*<\/h2>(\s*<p class="r-klein">[\s\S]*?<\/p>)?/, '<h2>Bepalingen</h2><p class="r-klein">Onder elk artikel staat in een grijs vak de toelichting voor de jurist: waarom de bepaling erin staat en de bron. Die toelichting staat niet in de tender die naar de markt gaat.</p>');
      var toel = vol.slice(i1, iv > i1 && iv < i3 ? iv : i3) + vol.slice(i4);
      return art + '<h1>Toelichting bij deze overeenkomst</h1>' + (rl ? '<h2>Richtlijnen van de opdrachtgever</h2><p>' + esc(rl) + '</p>' : '') + toel;
    }
    var h = html(state, true);
    if (soort !== 'schoon') return h;
    var a = h.indexOf('<h2>3. De eisen'); if (a < 0) return h;
    var b = h.indexOf('<h2>4. ', a);
    return h.slice(a, b < 0 ? undefined : b).replace(/^<h2>[^<]*<\/h2>(\s*<p class="r-klein">[\s\S]*?<\/p>)?/, '<h2>Bepalingen</h2>');
  }
  function tekstUitDocx(bytes) {
    // Onze docx is een zip zonder compressie: document.xml staat leesbaar in de bytes.
    var t = typeof TextDecoder !== 'undefined' ? new TextDecoder('utf-8').decode(bytes) : Buffer.from(bytes).toString('utf8');
    var a = t.indexOf('<w:body>'), b = t.indexOf('</w:body>');
    return t.slice(a, b).split('</w:p>').map(function (p) {
      return p.replace(/<w:tab\/>/g, ' ').replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim();
    }).filter(Boolean);
  }
  // Alle plekken die nog ingevuld of gecontroleerd moeten worden, met het artikel waar ze staan.
  function invulpunten(state) {
    var bytes = docxBytes(state, 'schoon'); if (!bytes) return [];
    var plek = 'Voorblad en partijen', uit = [];
    tekstUitDocx(bytes).forEach(function (r) {
      var m = r.match(/^(Artikel\s+\d+[^\[]{0,80}|Ondertekening|ONDERTEKENING|Partijen|PARTIJEN|De ondergetekenden|ONDERGETEKENDEN)/);
      if (m && r.length < 120) plek = m[1].trim();
      (r.match(/\[[^\]\[]{2,160}\]/g) || []).forEach(function (x) {
        if (/^\[\d+\]$/.test(x)) return;
        uit.push({ plek: plek, wat: x.replace(/^\[|\]$/g, ''), wie: /leverancier|kvk|opdrachtnemer|inschrijver/i.test(x + r) && !/opdrachtgever/i.test(x) ? 'Leverancier' : 'Opdrachtgever', zin: r.length > 220 ? r.slice(0, 217) + '...' : r });
      });
    });
    return uit;
  }
  // Wijzigingslog: wie veranderde wat, wanneer en waarom (voor de jurist). Ook aftekeningen als de site die bijhoudt.
  function wijzigingslog(state) {
    var a = ap(state), rijen = [];
    var titel = function (id) { return ((eisVan(id) || {}).titel) || id; };
    var ACTIE = { weg: 'Eis weggehaald', toegevoegd: 'Eis toegevoegd', gewijzigd: 'Tekst aangepast', opgenomen: 'Opgenomen uit aanbevelingen', teruggezet: 'Teruggezet', aangenomen: 'Voorstel aangenomen', 'voorstel verwijderd': 'Voorstel verwijderd', afgetekend: 'Afgetekend door jurist', 'aftekening vervallen': 'Aftekening vervallen' };
    // Het log van de site (ap(state).log) is de bron als het er is: elke actie met tijd, naam en rol.
    if (Array.isArray(a.log) && a.log.length) {
      return a.log.map(function (x) { return { datum: String(x.tijd || '').replace('T', ' ').slice(0, 16), door: wieTekst(x.wie) + (x.rol ? ' (' + x.rol + ')' : ''), wat: ACTIE[x.actie] || x.actie || '', eis: x.titel || titel(x.eisId), reden: x.reden || '' }; });
    }
    a.weg.forEach(function (x) { rijen.push({ datum: x.datum || '', door: wieTekst(x.door || x.wie), wat: 'Eis weggehaald', eis: titel(x.id), reden: (x.soort ? x.soort + ': ' : '') + (x.reden || x.toelichting || '') }); });
    a.toegevoegd.forEach(function (x) { rijen.push({ datum: x.datum || '', door: wieTekst(x.door || x.wie), wat: 'Eis toegevoegd', eis: x.titel || x.id, reden: (x.soort ? x.soort + ': ' : '') + (x.reden || x.toelichting || '') }); });
    a.gewijzigd.forEach(function (x) { rijen.push({ datum: x.datum || '', door: wieTekst(x.door || x.wie), wat: 'Tekst aangepast', eis: titel(x.id), reden: (x.soort ? x.soort + ': ' : '') + (x.reden || x.toelichting || '') }); });
    a.opgenomen.forEach(function (x) { rijen.push({ datum: x.datum || '', door: wieTekst(x.door || x.wie), wat: 'Opgenomen uit aanbevelingen', eis: titel(x.id), reden: x.reden || '' }); });
    var af = a.afgetekend || (state && state.aftekening) || [];
    (Array.isArray(af) ? af : Object.keys(af).map(function (k) { var v = af[k] || {}; v.id = v.id || k; return v; })).forEach(function (x) {
      rijen.push({ datum: x.datum || x.tijd || '', door: wieTekst(x.door || x.jurist) + (x.rol ? ' (' + x.rol + ')' : ''), wat: 'Afgetekend door jurist' + (x.methode ? ' via ' + x.methode : ''), eis: titel(x.id), reden: x.opmerking || x.reden || '' });
    });
    rijen.sort(function (p, q) { return String(p.datum).localeCompare(String(q.datum)); });
    return rijen;
  }
  function csvVan(koppen, rijen) {
    // Een cel die met = + - @ tab of CR begint, leest een rekenblad als formule; de apostrof voorkomt dat.
    var c = function (v) { v = String(v == null ? '' : v); if (/^[=+\-@\t\r]/.test(v)) v = "'" + v; return /[";\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v; };
    return '﻿' + [koppen.map(function (k) { return c(k[1]); }).join(';')].concat(rijen.map(function (r) { return koppen.map(function (k) { return c(r[k[0]]); }).join(';'); })).join('\r\n');
  }
  function lijstDocx(state, titel, uitleg, koppen, rijen, leeg) {
    var hs = huisstijl(state), wie = opdrachtgever(state);
    var t = function (v, kop) { return { runs: [{ t: String(v == null ? '' : v), b: !!kop }], kop: !!kop }; };
    var blokken = [{ soort: 'logo', hoogte: 1.6 }, { soort: 'h1', runs: [{ t: titel }] }, { soort: 'p', runs: [{ t: (aankoop(state).naam || tenderLabel(state)).replace(/^Voorbeeld:\s*/, '') + ' · ' + wie + ' · ' + new Date().toLocaleDateString('nl-NL') }] },
      { soort: 'klein', runs: [{ t: uitleg }] }];
    if (rijen.length) blokken.push({ soort: 'tabel', rijen: [koppen.map(function (k) { return t(k[1], true); })].concat(rijen.map(function (r) { return koppen.map(function (k) { return t(r[k[0]]); }); })) });
    else blokken.push({ soort: 'p', runs: [{ t: leeg }] });
    return CS.docx.maak({ titel: titel, organisatie: wie, logo: hs.logo, zet: hs.zet, kleur: hs.kleur, kleur2: hs.kleur2, lettertype: hs.font, lettertypeKop: hs.font,
      voetregels: [demoRegel(state)], status: 'Concept', demo: true, blokken: blokken });
  }
  var KOP_INVUL = [['plek', 'Waar'], ['wat', 'Wat invullen of controleren'], ['wie', 'Wie'], ['zin', 'Zin in het contract']];
  var KOP_LOG = [['datum', 'Datum'], ['door', 'Door'], ['wat', 'Wat'], ['eis', 'Eis'], ['reden', 'Reden']];
  // Alle downloads in één lijst: { naam, mime, bytes|tekst }. Het scherm (Front-end) maakt de knoppen.
  function downloads(state) {
    var DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', CSV = 'text/csv;charset=utf-8', sl = slug(state);
    var inv = invulpunten(state), log = wijzigingslog(state);
    return [
      { id: 'schoon', label: 'Tender (schoon)', naam: 'tender-' + sl + '.docx', mime: DOCX, bytes: docxBytes(state, 'schoon') },
      { id: 'motivering', label: 'Tender met motivering', naam: 'tender-' + sl + '-met-motivering.docx', mime: DOCX, bytes: docxBytes(state, 'motivering') },
      { id: 'rapport', label: 'Rapport (om te printen of als PDF)', naam: 'rapport-' + sl + '.html', mime: 'text/html;charset=utf-8', tekst: kortRapportHtml(state) },
      { id: 'rapport-volledig', label: 'Volledig rapport met alle artikelen', naam: 'rapport-volledig-' + sl + '.html', mime: 'text/html;charset=utf-8', tekst: rapportHtml(state) },
      { id: 'invullen', label: 'Nog in te vullen (' + inv.length + ')', naam: 'in-te-vullen-' + sl + '.docx', mime: DOCX,
        bytes: lijstDocx(state, 'Nog in te vullen of te controleren', 'Alle plekken in de tender met [ ]. Opdrachtgever vult vóór publicatie in; Leverancier vult in bij inschrijving.', KOP_INVUL, inv, 'Er staat niets meer open.') },
      { id: 'invullen-csv', label: 'Nog in te vullen (CSV)', naam: 'in-te-vullen-' + sl + '.csv', mime: CSV, tekst: csvVan(KOP_INVUL, inv) },
      { id: 'wijzigingslog', label: 'Wijzigingslog voor de jurist (' + log.length + ')', naam: 'wijzigingslog-' + sl + '.docx', mime: DOCX,
        bytes: lijstDocx(state, 'Wijzigingslog', 'Elke wijziging ten opzichte van de goedgekeurde eisen, met naam, datum en reden. Voor de jurist die de tender aftekent.', KOP_LOG, log, 'Geen wijzigingen: alle eisen komen ongewijzigd uit de goedgekeurde database.') },
      { id: 'wijzigingslog-csv', label: 'Wijzigingslog (CSV)', naam: 'wijzigingslog-' + sl + '.csv', mime: CSV, tekst: csvVan(KOP_LOG, log) }
    ];
  }
  // Het rapport zoals op het scherm, als los HTML-bestand met de opmaak van de site. Openen en Ctrl+P geeft een PDF (wens Octavian 10 dec).
  function rapportHtml(state) {
    var css = '';
    try { css = Array.prototype.map.call(root.document.querySelectorAll('style'), function (x) { return x.textContent; }).join('\n'); } catch (e) { css = ''; }
    var rl = String(aankoop(state).richtlijnen || '').trim();
    return '<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><title>Rapport ' + esc(aankoop(state).naam || tenderLabel(state)) + '</title><style>' + css +
      '\nbody{max-width:960px;margin:2rem auto;padding:0 1rem}.print-verberg{display:none!important}</style></head><body>' +
      (rl ? '<h2>Context en richtlijnen van de opdrachtgever</h2><p>' + esc(rl) + '</p>' : '') + html(state, false).replace(/<details class="r-sectie"/g, '<details class="r-sectie" open').replace(/<details class="r-reden-uitklap"/g, '<details class="r-reden-uitklap" open') +
      '</body></html>';
  }
  // Korte printversie (2 a 3 rapporten uitdelen): samenvatting, niveau en de lijst met eisen, zonder volledige artikeltekst
  // en zonder de lijst met afgevallen eisen. De volledige versie blijft rapportHtml.
  function kortRapportHtml(state) {
    var s = selectie(state); if (!s) return '';
    var h = html(state, false), a = h.indexOf('<h2>3. De eisen');
    if (a >= 0) {
      var b = h.indexOf('<details class="r-sectie" id="r-niet-gekozen"', a); if (b < 0) b = h.indexOf('<h2>Verantwoording', a); if (b < 0) b = h.indexOf('<footer', a);
      var nr = 0, lijstHtml = '<h2>3. De eisen in het contract (' + s.eisen.length + ')</h2><p class="r-klein">Alleen de titels. De volledige artikeltekst staat in de Word-tender; waarom en bron per eis in het volledige rapport.</p>' +
        hoofdstukken(s.eisen).map(function (g) {
          var bij = g.naam === 'Bijlage';
          return '<h3>' + esc(bij ? 'Bijlagen bij het contract' : g.naam) + '</h3><ul class="r-kortlijst">' + g.eisen.map(function (e) {
            return '<li>' + (bij ? '' : 'Artikel ' + (++nr) + ': ') + esc(e.titel) + (e.wettelijk ? ' <em>(wettelijk)</em>' : '') + (e.extra ? ' <em>(toegevoegd)</em>' : '') + (e.aangepast ? ' <em>(aangepast)</em>' : '') +
              (e.ts ? ' <em>(voorstel van een taalmodel, aangenomen' + (e.ts.herkomst ? '; ' + esc(e.ts.herkomst) : '') + ')</em>' : '') + '</li>';
          }).join('') + '</ul>';
        }).join('');
      if (CS.openPlekken) lijstHtml += CS.openPlekken.bijlageHtml(state, s.eisen.filter(function (x) { return !x.ts; }));
      if (CS.tenderspecifiek) lijstHtml += CS.tenderspecifiek.openRegel(state);
      var weg = s.alleAfvallers.length ? '<p class="r-klein">' + s.alleAfvallers.length + ' eisen uit de database vallen af, elk met een reden en bron. Die staan in het volledige rapport.</p>' : '';
      var rest = h.slice(b < 0 ? h.length : b);
      rest = rest.replace(/<details class="r-sectie" id="r-niet-gekozen">[\s\S]*?<\/div><\/details>/, '');
      h = h.slice(0, a) + lijstHtml + weg + rest;
    }
    var css = '';
    try { css = Array.prototype.map.call(root.document.querySelectorAll('style'), function (x) { return x.textContent; }).join('\n'); } catch (e) { css = ''; }
    var rl = String(aankoop(state).richtlijnen || '').trim();
    return '<!DOCTYPE html><html lang="nl"><head><meta charset="utf-8"><title>Rapport (kort) ' + esc(aankoop(state).naam || tenderLabel(state)) + '</title><style>' + css +
      '\nbody{max-width:960px;margin:2rem auto;padding:0 1rem}.print-verberg{display:none!important}.r-kortlijst{columns:2;column-gap:2rem;margin:0 0 .6rem;padding-left:1.1rem}.r-kortlijst li{break-inside:avoid;margin:0}</style></head><body>' +
      (rl ? '<h2>Context en richtlijnen van de opdrachtgever</h2><p>' + esc(rl) + '</p>' : '') + h + '</body></html>';
  }
  function slug(state) { return String(aankoop(state).naam || 'tender').toLowerCase().replace(/^voorbeeld:\s*/, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'tender'; }
  // In de artifact-viewer gaat een download via claude.use('downloads'); daarbuiten via een gewone link.
  function linkDownload(inhoud, type, naam) {
    var blob = new Blob([inhoud], { type: type });
    var url = URL.createObjectURL(blob), a = document.createElement('a');
    a.href = url; a.download = naam; a.style.display = 'none';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 500);
  }
  function download(inhoud, type, naam) {
    if (root.claude && typeof root.claude.use === 'function') {
      root.claude.use('downloads').then(function (d) {
        if (!d) { linkDownload(inhoud, type, naam); return; }
        var data = typeof inhoud === 'string' ? inhoud : new Blob([inhoud], { type: type });
        return d.save({ filename: naam, data: data }).catch(function () { /* geweigerd door de gebruiker */ });
      }, function () { linkDownload(inhoud, type, naam); });
      return naam;
    }
    linkDownload(inhoud, type, naam);
    return naam;
  }
  function downloadWord(state) { var b = docxBytes(state); return b ? download(b, 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'contract-' + slug(state) + '.docx') : null; }
  function downloadCsv(state) { var s = selectie(state); return s ? download('﻿' + CS.selectie.exportCsv(s.ruw, { onderbouwing: CS.tenderNiveau.keuzeTekst(state) }), 'text/csv', 'eisenset-' + slug(state) + '.csv') : null; }
  function downloadJson(state) { var s = selectie(state); return s ? download(CS.selectie.exportJson(s.ruw, { voorstel: s.niveau.voorgesteld, onderbouwing: CS.tenderNiveau.keuzeTekst(state) }), 'application/json', 'eisenset-' + slug(state) + '.json') : null; }

  // Blok op het scherm Resultaat.
  // Kloof tussen de demo en hoe het moet worden (wens Octavian 10 dec): één keer, algemeen, voor de opdrachtgever.
  function kloofHtml() {
    return '<div class="melding melding--info kloof"><p><strong>Nu en straks.</strong> In deze demo zijn de eisen in de database een concept van het projectteam. ' +
      'Ze zijn nog niet door juristen goedgekeurd, nog niet allemaal volledig SMART uitgewerkt en nog niet op mazen (loopholes) getoetst. ' +
      'Straks is elke eis in de database vooraf goedgekeurd door juristen, volledig SMART en zonder mazen. De jurist van uw organisatie tekent daarna per tender elke eis af. ' +
      'De demo laat zien hoe de werkwijze gaat, niet dat de tekst juridisch klopt.</p></div>';
  }
  function tenderDownloads(state) {
    var l = [];
    try { l = CS.eisenRapport.downloads ? lijst(CS.eisenRapport.downloads(state)) : []; } catch (x) { l = []; }
    return l;
  }
  var DL_DOEL = {
    schoon: 'Om te publiceren: het contract in de huisstijl van uw organisatie, zonder verantwoording.',
    motivering: 'Voor het dossier: elke eis met waarom en bron, uw context en richtlijnen, en de eisen die niet zijn gekozen met hun reden.',
    rapport: 'Kort rapport van 6 à 8 A4 om uit te delen: samenvatting, niveau en de lijst met eisen. Open het bestand en kies Printen of Opslaan als PDF.',
    'rapport-volledig': 'Het hele rapport zoals hierboven, met de volledige tekst van elk artikel (ruim 60 A4).',
    invullen: 'Alle plekken die u of de jurist nog moet invullen, per artikel.',
    'invullen-csv': 'Dezelfde invulpunten als tabel.',
    wijzigingslog: 'Voor de jurist: wie wat heeft aangepast of afgetekend, wanneer en waarom.',
    'wijzigingslog-csv': 'Hetzelfde log als tabel, voor het archief.'
  };
  // Alleen op id: de bestandsnaam komt van de tendernaam en kan zelf 'log' of 'invul' bevatten.
  function vrij(id) { return /^(invullen|invullen-csv|wijzigingslog|wijzigingslog-csv)$/.test(String(id || '')); }
  function downloadsHtml(state) {
    var klaar = !CS.aftekenen || CS.aftekenen.klaar(state);
    var dis = klaar ? '' : ' aria-disabled="true"';
    var l = tenderDownloads(state), h = '<div class="er-downloads print-verberg" id="er-downloads"><h2 class="tussenkop">Downloads</h2>' +
      (klaar ? '' : '<p class="aft-slot">De tender kunt u downloaden zodra een jurist alle eisen heeft afgetekend. De lijst met invulpunten en het log kunt u nu al downloaden, om aan de jurist te geven.</p>') +
      '<ul class="downloads">';
    function rij(knop, doel) { return '<li>' + knop + ' <span class="downloads__doel">' + doel + '</span></li>'; }
    if (l.length) {
      l.forEach(function (x, i) {
        var v = vrij(x.id);
        h += rij('<button type="button" class="knop ' + (i === 0 ? 'knop--primair' : 'knop--secundair') + ' knop--klein" data-actie="er-dl" data-i="' + i + '"' + (v ? '' : dis) + '>' + esc(x.label || x.titel || x.naam) + '</button>', esc(DL_DOEL[x.id] || x.omschrijving || x.naam));
      });
    } else {
      if (CS.docx) h += rij('<button type="button" class="knop knop--primair knop--klein" data-actie="er-word"' + dis + '>Tender om te publiceren (Word)</button>', 'Het contract in de huisstijl van uw organisatie, zonder verantwoording.');
      h += rij('<button type="button" class="knop knop--secundair knop--klein" data-actie="er-print"' + dis + '>Tender met motivering (printen of als PDF)</button>', 'Elke eis met waarom en bron, en de eisen die niet zijn gekozen met hun reden.');
    }
    if (CS.aftekenen && !l.filter(function (x) { return /log/.test(String(x.id || '')); }).length) {
      h += rij('<button type="button" class="knop knop--secundair knop--klein" data-actie="er-log">Wijzigings- en aftekenlog (CSV)</button>', 'Wie wat heeft aangepast of afgetekend, wanneer en waarom. Voor het dossier en de jurist.');
    }
    h += rij('<button type="button" class="knop knop--secundair knop--klein" data-actie="er-csv"' + dis + '>Eisenset (CSV)</button> <button type="button" class="knop knop--secundair knop--klein" data-actie="er-json"' + dis + '>Eisenset (JSON)</button>', 'Alle eisen en afvallers als tabel, voor uw inkoopsysteem of Excel.');
    return h + '</ul><p class="veld__fout er-dl-fout" role="alert" hidden></p></div>';
  }
  function blok(state) {
    var s = selectie(state);
    if (!s) return '';
    return '<h2 class="tussenkop">Uw eisen voor deze tender</h2>' + kloofHtml() +
      '<div class="melding melding--succes"><p>' + s.eisen.filter(function (e) { return !e.ts; }).length + ' eisen passen bij ' + (s.geenIct ? 'deze inkoop zonder ICT-dienst' : 'SEAL-' + s.niveau.eis + ' en bij wat u inkoopt') + '. Elke eis heeft een bron. ' +
      s.alleAfvallers.length + ' eisen vallen af, elk met een reden.</p></div>' +
      (CS.tenderspecifiek ? CS.tenderspecifiek.statusBlok(state) : '') +
      '<div class="er-aftekenvak">' + (CS.aftekenen ? CS.aftekenen.paneelHtml(state) : '') + '</div>' +
      '<div class="er-downloadvak">' + downloadsHtml(state) + '</div>' +
      '<div class="op-vak">' + (CS.openPlekken ? CS.openPlekken.html(state) : '') + '</div>' +
      '<details class="uitklap er-uitklap" open><summary>Rapport: niveau, eisen, bronnen en verantwoording</summary><div class="uitklap__inhoud er-rapportvak">' + html(state, false, { knoppen: true }) + '</div></details>';
  }

  // Knoppen; app.js geeft geen eigen afhandeling voor deze acties.
  function koppel(el, state, app) {
    if (CS.tenderNiveau && CS.tenderNiveau.koppel) CS.tenderNiveau.koppel(el, state, app);
    if (CS.aftekenen) CS.aftekenen.koppel(el, state, function () { ververs(); });
    if (CS.tenderspecifiek) CS.tenderspecifiek.koppel(el, state, app, function () { ververs(); });
    if (CS.openPlekken) CS.openPlekken.koppel(el, state, app);
    // Enter in een tekstveld van dit blok mag het formulier niet naar de volgende stap sturen.
    el.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target && e.target.closest && e.target.closest('.er-aanpas')) e.stopPropagation(); }, true);
    function ververs() {
      var vak = el.querySelector('.er-rapportvak');
      var y = root.pageYOffset || 0;
      var zetTerug = CS.onthoudOpen ? CS.onthoudOpen(vak) : function () {};
      if (vak) vak.innerHTML = html(state, false, { knoppen: true });
      zetTerug(vak);
      var av = el.querySelector('.er-aftekenvak'), dv = el.querySelector('.er-downloadvak');
      if (av && CS.aftekenen) { var zt2 = CS.onthoudOpen ? CS.onthoudOpen(av) : function () {}; av.innerHTML = CS.aftekenen.paneelHtml(state); zt2(av); }
      if (dv) dv.innerHTML = downloadsHtml(state);
      var ov = el.querySelector('.op-vak');
      if (ov && CS.openPlekken) ov.innerHTML = CS.openPlekken.html(state);
      try { root.scrollTo(root.pageXOffset || 0, y); } catch (x) {}
      if (app && typeof app.bewaar === 'function') app.bewaar();
    }
    function velden(v) {
      var r = v.querySelector('input[type=radio]:checked');
      return { soort: r ? r.value : '', tekst: (v.querySelector('.er-toelichting') || {}).value, wie: (v.querySelector('.er-wie') || {}).value };
    }
    function toon(v, f) { var m = v.querySelector('.er-fout'); if (m) { m.textContent = f; m.hidden = false; } }
    el.addEventListener('click', function (e) {
      var ak = e.target && e.target.closest ? e.target.closest('[data-actie="er-weg"],[data-actie="er-toevoeg"],[data-actie="er-terug"],[data-actie="er-wijzig"],[data-actie="er-opnemen"]') : null;
      if (ak) {
        e.preventDefault();
        var act = ak.getAttribute('data-actie'), vak2 = ak.closest('.er-aanpas__vak'), res;
        if (act === 'er-terug') res = { ok: terugzetten(state, ak.getAttribute('data-id')) };
        else if (act === 'er-opnemen') res = opnemen(state, ak.getAttribute('data-id'));
        else if (act === 'er-wijzig') { var fw = velden(vak2); res = wijzigen(state, vak2.getAttribute('data-id'), (vak2.querySelector('.er-wijzigtekst') || {}).value, fw.soort, fw.tekst, fw.wie); }
        else {
          var f = velden(vak2);
          res = act === 'er-weg' ? weghalen(state, vak2.getAttribute('data-id'), f.soort, f.tekst, f.wie)
            : toevoegen(state, (vak2.querySelector('.er-tekst') || {}).value, f.soort, f.tekst, f.wie);
        }
        if (res.ok) { var dt = ak.closest('details'); if (dt) dt.open = false; ververs(); } else if (vak2) toon(vak2, res.fout || '');
        return;
      }
      var k = e.target && e.target.closest ? e.target.closest('[data-actie^="er-"]') : null;
      if (!k) return;
      var a = k.getAttribute('data-actie');
      var l = a === 'er-dl' ? tenderDownloads(state) : [], item = a === 'er-dl' ? l[Number(k.getAttribute('data-i'))] : null;
      var magAltijd = a === 'er-log' || (item && vrij(item.id));
      if (!magAltijd && CS.aftekenen && /^er-(word|print|csv|json|dl)$/.test(a) && !CS.aftekenen.klaar(state)) {
        var m = el.querySelector('.er-dl-fout'), o = CS.aftekenen.overzicht(state);
        if (m) { m.textContent = 'Nog ' + o.open.length + ' van ' + o.totaal + ' eisen zijn niet afgetekend door een jurist. Downloaden kan pas als alle eisen zijn afgetekend.'; m.hidden = false; }
        return;
      }
      if (a === 'er-log') download('﻿' + CS.aftekenen.logCsv(state), 'text/csv', 'log-' + slug(state) + '.csv');
      else if (a === 'er-dl' && item) download(item.bytes != null ? item.bytes : item.tekst, item.mime || 'application/octet-stream', item.naam);
      else if (a === 'er-word') downloadWord(state);
      else if (a === 'er-csv') downloadCsv(state);
      else if (a === 'er-json') downloadJson(state);
      else if (a === 'er-print') {
        try { root.print(); } catch (x) { /* print geweigerd in een kader */ }
      }
    });
  }
  // Keuze: printen (knop "Print dit overzicht" of Ctrl+P) blijft altijd mogelijk, maar een tenderspecifieke eis komt pas op
  // papier na aftekening door de jurist. Geeft '' als er niets weg te laten is (dan volstaat het rapport van het scherm).
  function printHtml(state) {
    if (!CS.tenderspecifiek) return '';
    var n = CS.tenderspecifiek.aangenomen(state).filter(function (e) { return !CS.aftekenen || !CS.aftekenen.status(state, e).ok; }).length;
    if (!n) return '';
    return html(state, false, { afgetekendeTs: true }).replace(/<\/article>$/, '<p class="r-klein">Niet in deze afdruk: ' + n + (n === 1 ? ' tenderspecifieke eis' : ' tenderspecifieke eisen') + ' zonder aftekening door een jurist.</p></article>');
  }
  // Printen (knop of Ctrl+P) op een scherm met het rapport: alleen het rapport, zonder websitekop en knoppen.
  function voorPrint() {
    if (typeof document === 'undefined') return;
    var r = document.querySelector('.e-rapport');
    if (!r) return;
    var vak = document.getElementById('print-vak');
    if (!vak) { vak = document.createElement('div'); vak.id = 'print-vak'; document.body.appendChild(vak); }
    var st = CS.app && CS.app.state;
    vak.innerHTML = (st && r.closest('.er-rapportvak') && printHtml(st)) || r.outerHTML;
    Array.prototype.forEach.call(vak.querySelectorAll('details.r-sectie, details.r-reden-uitklap'), function (d) { d.open = true; });
    document.body.classList.add('print-rapport');
  }
  function naPrint() {
    if (typeof document === 'undefined') return;
    document.body.classList.remove('print-rapport');
    var vak = document.getElementById('print-vak'); if (vak) vak.innerHTML = '';
  }
  if (root.addEventListener && typeof document !== 'undefined') {
    root.addEventListener('beforeprint', voorPrint);
    root.addEventListener('afterprint', naPrint);
    if (root.matchMedia) { try { root.matchMedia('print').addListener(function (m) { if (m.matches) voorPrint(); else naPrint(); }); } catch (x) { /* oud */ } }
  }

  CS.eisenRapport = { vulIn: vulIn, downloads: downloads, rapportHtml: rapportHtml, kortRapportHtml: kortRapportHtml, printHtml: printHtml, invulpunten: invulpunten, wijzigingslog: wijzigingslog, inhoudVoor: inhoudVoor, bronTekst: bronTekst, bronnenVan: bronnenVan, selectie: selectie, html: html, blok: blok, koppel: koppel, docxBytes: docxBytes, huisstijl: huisstijl, opdrachtgever: opdrachtgever,
    apBewaar: apBewaar, apLog: apLog, weghalen: weghalen, toevoegen: toevoegen, wijzigen: wijzigen, opnemen: opnemen, misschienRelevant: misschienRelevant, terugzetten: terugzetten, aanpassingen: ap, volgtUitSeal: volgtUitSeal, SOORTEN: SOORTEN };
  if (typeof module !== 'undefined' && module.exports) module.exports = CS.eisenRapport;
})(typeof globalThis !== 'undefined' ? globalThis : this);
