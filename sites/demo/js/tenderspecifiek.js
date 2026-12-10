// Tenderspecifieke eisen: een taalmodel (deepseek via GreenPT) stelt ze op uit de context van de ambtenaar en uit
// openbare normbronnen, het beslismodel Metis controleert ze. De aanroep gaat naar onze backend; in de browser staat geen
// sleutel. Grondregel: geen taalmodel beslist over niveau, classificatie of selectie. Dit zijn voorstellen; alleen wat de
// ambtenaar aanneemt, komt in de documenten, en daar tekent de jurist het per eis af (js/aftekenen.js).
(function (root) {
  var CS = root.CS = root.CS || {};
  var STANDAARD_API = 'https://ons-systeem.goals-app.workers.dev';
  var HOOFDSTUK = 'Tenderspecifieke eisen';
  var MIN_CONTEXT = 20, MAX_CONTEXT = 20000, MAX_EISEN = 5, TIMEOUT_MS = 150000;
  var INTRO = 'Opgesteld door een taalmodel uit uw context en openbare bronnen, gecontroleerd door Metis. Dit zijn voorstellen: u beslist.';
  var VLAGGEN = {
    aanleiding: 'past niet zeker bij uw context', bron: 'bron ondersteunt het niet zeker', toetsbaar: 'niet zeker toetsbaar',
    maas: 'mogelijk een maas', uitsluiting: 'sluit mogelijk partijen uit', nieuw: 'mogelijk al gedekt door vaste eisen',
    wisselvallig: 'Metis twijfelt', 'metis-fout': 'Metis gaf geen oordeel'
  };

  // Lopende verzoeken en fouten per sleutel. Bewust niet in de state: na herladen mag niets "bezig" blijven.
  var bezig = {}, fouten = {}, laatste = '';
  var scherm = { el: null, ververs: null };

  function lijst(x) { return Array.isArray(x) ? x : []; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function er() { return CS.eisenRapport; }
  function aankoop(state) { return (state && state.aankoop) || {}; }
  function webUrl(u) { return /^https?:\/\//i.test(String(u || '')) ? String(u) : ''; }
  function procent(k) { return typeof k === 'number' && isFinite(k) ? Math.round(k * 100) + '%' : 'geen oordeel'; }
  function datumNl(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return String(iso || 'onbekende datum');
    return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' });
  }

  // ---------------------------------------------------------------- verzoek en sleutel
  function apiAdres() {
    var a = '';
    try { var m = /[?&]api=([^&#]*)/.exec((root.location && root.location.search) || ''); if (m) a = decodeURIComponent(m[1]); } catch (e) { a = ''; }
    if (!a) { try { a = (root.localStorage && root.localStorage.getItem('cs-ts-api')) || ''; } catch (e2) { a = ''; } }
    // Alleen https, of http op de eigen machine; niets met gebruikersnaam@ (dat kan naar een andere host wijzen).
    if (!/^(https:\/\/|http:\/\/(localhost|127\.0\.0\.1)([:\/]|$))/i.test(a) || /^[a-z]+:\/\/[^\/?#]*@/i.test(a)) a = '';
    return (a || STANDAARD_API).replace(/\/+$/, '');
  }
  function contextVan(state) { return String(aankoop(state).richtlijnen || '').trim().slice(0, MAX_CONTEXT); }
  // De body van het verzoek, of { waarom } als er nog niets gevraagd kan worden.
  function invoer(state) {
    var a = aankoop(state);
    if (!a.tender) return { waarom: 'tender' };
    if (contextVan(state).length < MIN_CONTEXT) return { waarom: 'context' };
    if (!lijst(state.kolommen).length) return { waarom: 'gegevens' };
    // De vaste selectie, zoals het rapport die maakt, zonder de tenderspecifieke eisen zelf.
    var s = er() && er().selectie(state, { zonderTs: true });
    if (!s) return { waarom: 'gegevens' };
    var soort = lijst(CS.tendersoorten).filter(function (x) { return x.id === a.tender; })[0];
    return { body: {
      context: contextVan(state), tendersoort: a.tender, tendersoortLabel: soort && a.tender !== 'anders' ? soort.label : String(a.tenderAnders || '').slice(0, 200),
      organisatie: a.organisatie ? er().opdrachtgever(state) : '', niveau: { eis: s.niveau.eis, streef: Math.max(s.niveau.eis, s.niveau.streef || s.niveau.eis) },   // backend weigert streef < eis
      // Zelf toegevoegde eisen (extra-N) staan niet in de bibliotheek van de backend; die zou ze weigeren.
      gekozen: s.eisen.map(function (e) { return e.id; }).filter(function (id) { return !/^extra-/.test(String(id)); }), max: MAX_EISEN
    } };
  }
  // FNV-1a, twee keer met een ander begin: genoeg om te zien of de invoer veranderd is.
  function hash(t) {
    function fnv(h) { for (var i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); } return ('0000000' + (h >>> 0).toString(16)).slice(-8); }
    return fnv(0x811c9dc5) + fnv(0x050c5d1f);
  }
  function sleutelVan(b) {
    return hash(JSON.stringify([String(b.context || '').trim(), b.tendersoort, b.tendersoortLabel || '', b.organisatie || '', b.niveau && b.niveau.eis, b.niveau && b.niveau.streef, lijst(b.gekozen).slice().sort()]));
  }
  function sleutel(state) { var i = invoer(state); return i.body ? sleutelVan(i.body) : ''; }

  // ---------------------------------------------------------------- uitkomst en besluiten
  function ts(state) { var t = state && state.tenderspecifiek; return t && t.uitkomst && Array.isArray(t.uitkomst.eisen) ? t : null; }
  function kort(t) { return String(t.sleutel || '').slice(0, 6); }
  // Elk voorstel met een eigen volgnummer (voor de besluiten; het id van de dienst kan dubbel of __proto__ zijn) en het unieke id in de documenten (voor het aftekenen).
  function voorstellen(state) {
    var t = ts(state);
    if (!t) return [];
    return t.uitkomst.eisen.map(function (e, i) {
      var id = 'ts-' + (i + 1);
      return { e: e, id: id, docId: 'ts-' + kort(t) + '-' + (i + 1), besluit: (t.besluiten || {})[id] || { status: 'open' } };
    });
  }
  function gevlagd(e) { var m = e.metis || {}; return !!(m.vlag || lijst(m.vlaggen).length || m.fout); }
  // Volgorde van beoordelen: gevlagde eisen eerst, daarna oplopend op kans (zonder oordeel vooraan).
  function volgorde(rijen) {
    function kans(r) { var k = (r.e.metis || {}).kans; return typeof k === 'number' ? k : -1; }
    return rijen.slice().sort(function (a, b) { return (gevlagd(b.e) - gevlagd(a.e)) || (kans(a) - kans(b)); });
  }
  function leden(r) {
    if (r.besluit.tekst) return String(r.besluit.tekst).split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean);
    var e = r.e, uit = [String(e.tekst || e.titel || '')];
    if (e.meetwaarde) uit.push('Meetwaarde: ' + e.meetwaarde);
    if (e.bewijs) uit.push('Bewijs: ' + String(e.bewijs).replace(/[.\s]+$/, '') + '.' + (e.moment ? ' Moment: ' + e.moment + '.' : ''));
    return uit;
  }
  function stap(e, id) { return lijst(e.stappen).filter(function (s) { return s && s.id === id; })[0] || null; }
  function bronRegel(e) { var b = stap(e, 'bron'); return b ? [b.titel, b.plaats].filter(Boolean).join(', ') : ''; }
  function anderAdres(t) { return t.api && t.api !== STANDAARD_API ? 'Antwoord van een ander adres: ' + t.api : ''; }
  function herkomst(t) {
    var soort = t.uitkomst.mock ? 'testdata (mock), geen echte uitvoer van een taalmodel'
      : t.bron === 'opname' ? 'uit een opname van een eerdere live run (' + datumNl(t.opgenomen) + ')' : '';
    return [soort, anderAdres(t)].filter(Boolean).join('; ');
  }

  // De aangenomen eisen in de vorm van js/eisenrapport.js. Roept zelf nooit selectie() aan.
  function aangenomen(state) {
    var t = ts(state);
    return voorstellen(state).filter(function (r) { return r.besluit.status === 'aangenomen'; }).map(function (r) {
      var e = r.e, a = stap(e, 'aanleiding') || {}, b = stap(e, 'bron') || {};
      return {
        id: r.docId, titel: String(e.titel || 'Tenderspecifieke eis'), hoofdstuk: HOOFDSTUK, wettelijk: false, kern: false, niveaus: [], vorm: '', ondergrens: '', motivering: null,
        tekst: leden(r), bron: [bronRegel(e), webUrl(b.url)].filter(Boolean).join(' '),
        reden: 'Aanleiding uit uw context: "' + (a.citaat || '') + '". Bron: "' + (b.citaat || '') + '".',
        ts: { voorstel: e, gewijzigd: !!r.besluit.tekst, wanneer: r.besluit.wanneer || '', herkomst: herkomst(t) }
      };
    });
  }
  // Rij voor CSV en JSON (CS.selectie.exportRijen leest deze velden).
  function gekozenRij(e) {
    return { id: e.id, titel: e.titel, reden: e.reden, bron: e.bron, kern: false, vorm: '',
      opmerking: HOOFDSTUK + ' (voorstel van een taalmodel, aangenomen door de ambtenaar). Tekst: ' + e.tekst.join(' ') + ' Metis: ' + procent((e.ts.voorstel.metis || {}).kans) +
        (e.ts.gewijzigd ? ' (voor de oorspronkelijke tekst)' : '') + (e.ts.herkomst ? '. Let op: ' + e.ts.herkomst : '') + '.' };
  }
  function openAantal(state) { return voorstellen(state).filter(function (r) { return r.besluit.status === 'open'; }).length; }
  function verouderd(state) { var t = ts(state); return !!t && t.sleutel !== sleutel(state); }

  function zoek(state, id) { return voorstellen(state).filter(function (r) { return r.id === id; })[0]; }
  function besluit(state, id, wijziging, actie, reden) {
    var r = zoek(state, id);
    if (!r) return { ok: false, fout: 'Dit voorstel bestaat niet meer.' };
    var t = state.tenderspecifiek, b = Object.assign({ status: 'open' }, r.besluit, wijziging, { wanneer: new Date().toISOString() });
    t.besluiten = t.besluiten || {};
    t.besluiten[id] = b;
    if (er()) {
      // Andere tekst of niet meer aangenomen: een eerdere aftekening geldt niet meer.
      var af = er().aanpassingen(state).afgetekend;
      if (af[r.docId] && (b.status !== 'aangenomen' || 'tekst' in wijziging)) {
        delete af[r.docId];
        er().apLog(state, 'aftekening vervallen', r.docId, r.e.titel, 'Het voorstel is veranderd.');
      }
      er().apLog(state, actie, r.docId, r.e.titel, reden || '');
      er().apBewaar(state);
    }
    return { ok: true };
  }
  function aannemen(state, id) { return besluit(state, id, { status: 'aangenomen' }, 'aangenomen', 'Voorstel voor een tenderspecifieke eis aangenomen'); }
  function wijzigen(state, id, tekst) {
    tekst = String(tekst == null ? '' : tekst).split(/\n+/).map(function (x) { return x.trim(); }).filter(Boolean).join('\n');
    if (!tekst) return { ok: false, fout: 'De tekst is leeg. Wilt u de eis niet, kies dan Verwijderen.' };
    var r = zoek(state, id);
    if (!r) return { ok: false, fout: 'Dit voorstel bestaat niet meer.' };
    var origineel = leden({ e: r.e, besluit: {} }).join('\n');
    var nieuw = tekst === origineel ? '' : tekst;
    // Opslaan zonder wijziging laat de aftekening staan.
    if (nieuw === (r.besluit.tekst || '')) return { ok: true };
    return besluit(state, id, { tekst: nieuw }, 'gewijzigd', 'Tekst van een tenderspecifieke eis aangepast');
  }
  function verwijderen(state, id, reden) {
    reden = String(reden == null ? '' : reden).trim();
    return besluit(state, id, { status: 'verwijderd', reden: reden }, 'voorstel verwijderd', reden);
  }
  function terug(state, id) { return besluit(state, id, { status: 'open', reden: '' }, 'teruggezet', 'Besluit over een voorstel teruggedraaid'); }

  // ---------------------------------------------------------------- ophalen
  function actueelDoel(doel) {
    // Opnieuw begonnen of een ander voorbeeld geladen terwijl het verzoek liep: dan hoort het antwoord nergens meer bij.
    if (CS.app && CS.app.state && CS.app.state !== doel.state) return false;
    return doel.state.aankoop === doel.aankoop;
  }
  // Loopt er een verzoek waarvan het antwoord deze voorstellen gaat vervangen?
  function loopt(state) { return !!bezig[laatste] && bezig[laatste].doel.state === state; }
  function neemOp(state, uit) {
    var hadAangenomen = aangenomen(state).length > 0;
    if (er()) {
      var af = er().aanpassingen(state).afgetekend, waarom = uit.bron === 'opname' ? 'De tenderspecifieke eisen zijn vervangen door een opname.' : 'De tenderspecifieke eisen zijn opnieuw opgesteld.';
      // Eerst vastleggen wat vervalt, daarna pas vervangen.
      voorstellen(state).forEach(function (r) {
        if (af[r.docId]) er().apLog(state, 'aftekening vervallen', r.docId, r.e.titel, waarom);
        else if (r.besluit.status !== 'open' || r.besluit.tekst) er().apLog(state, 'Besluit vervallen', r.docId, r.e.titel, waarom);
      });
      Object.keys(af).forEach(function (k) { if (/^ts-/.test(k)) delete af[k]; });
      er().apBewaar(state);
    }
    state.tenderspecifiek = uit;
    return hadAangenomen;
  }
  function foutTekst(status, data) {
    var melding = data && data.fout ? String(data.fout) : 'de dienst geeft fout ' + status;
    // 401 en 404: de dienst draait wel, maar zonder dit onderdeel (bijvoorbeeld een oudere versie). Zeg dat in gewone taal.
    if (status === 401 || status === 403) return 'Live AI niet bereikbaar: de online dienst vraagt nu om aanmelding (fout ' + status + ').';
    if (status === 404) return 'Live AI niet bereikbaar: de online dienst kent dit onderdeel nu niet (fout 404). Misschien draait er net een andere versie.';
    if (status >= 500 && !(data && data.fout)) return 'Live AI niet bereikbaar: de online dienst of het taalmodel gaf een fout (' + status + ').';
    if (status === 429) return 'Live AI nu niet beschikbaar, te veel verzoeken: ' + (data && data.fout ? melding : 'probeer het over enkele minuten opnieuw');
    return status === 400 ? 'Het verzoek is geweigerd: ' + melding : 'Live AI niet bereikbaar: ' + melding;
  }
  function isObject(x) { return !!x && typeof x === 'object' && !Array.isArray(x); }
  // Een kapot antwoord mag het scherm en de documenten niet laten vallen: alles wat geen object is gaat eruit (in een kopie).
  function schoon(u) {
    return Object.assign({}, u, {
      eisen: lijst(u.eisen).filter(isObject).map(function (e) {
        var m = isObject(e.metis) ? e.metis : {};
        return Object.assign({}, e, { stappen: lijst(e.stappen).filter(isObject), metis: Object.assign({}, m, { vragen: lijst(m.vragen).filter(isObject) }) });
      }),
      afgevallen: lijst(u.afgevallen).filter(isObject)
    });
  }
  function vraag(body, api) {
    var stop = typeof AbortController === 'function' ? new AbortController() : null;
    var klok = stop ? setTimeout(function () { stop.abort(); }, TIMEOUT_MS) : null;
    var klaar = function () { if (klok) clearTimeout(klok); };
    return new Promise(function (ja) {
      if (typeof root.fetch !== 'function') throw new Error('deze browser kan geen verzoek doen');
      ja(root.fetch(api + '/api/tenderspecifiek', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), signal: stop ? stop.signal : undefined }));
    }).then(function (res) {
      return res.json().catch(function () { return null; }).then(function (data) {
        if (!res.ok) return { fout: foutTekst(res.status, data) };
        if (!data || !Array.isArray(data.eisen)) return { fout: 'Live AI niet bereikbaar: onverwacht antwoord van de dienst' };
        return { uitkomst: schoon(data) };
      });
    }).catch(function (x) {
      var reden = x && x.name === 'AbortError' ? 'geen antwoord binnen ' + (TIMEOUT_MS / 1000) + ' seconden' : 'geen verbinding met de dienst' + (x && x.message ? ' (' + x.message + ')' : '');
      return { fout: 'Live AI niet bereikbaar: ' + reden };
    }).then(function (r) { klaar(); return r; });
  }
  // Start op de achtergrond. Geeft de belofte terug, of null als er niets te vragen is.
  // Zonder opties.opnieuw: niet als er al een uitkomst is (ook een verouderde: dan kiest de ambtenaar) of een fout was.
  function start(state, opties) {
    var o = opties || {}, i = invoer(state);
    if (!i.body) return null;
    var k = sleutelVan(i.body);
    if (bezig[k]) { bezig[k].doel = { state: state, aankoop: state.aankoop }; laatste = k; return bezig[k].belofte; }
    if (!o.opnieuw && (ts(state) || fouten[k])) return null;
    delete fouten[k];
    laatste = k;
    var taak = bezig[k] = { doel: { state: state, aankoop: state.aankoop } }, api = apiAdres();
    taak.belofte = vraag(i.body, api).then(function (r) {
      delete bezig[k];
      var doel = taak.doel;
      if (r.fout) fouten[k] = r.fout;
      var hadAangenomen = false;
      if (r.uitkomst && laatste === k && actueelDoel(doel)) {
        hadAangenomen = neemOp(doel.state, { sleutel: k, bron: 'live', api: api, uitkomst: r.uitkomst, besluiten: {} });
        if (CS.app && CS.app.bewaar) CS.app.bewaar();
      }
      if (actueelDoel(doel)) werkBij(doel.state, hadAangenomen);
      return r;
    });
    werkBij(state);
    return taak.belofte;
  }
  function opnameVan(state) {
    var o = (CS.tsOpnames || {})[state && state.casus];
    if (!o || !o.uitkomst || !Array.isArray(o.uitkomst.eisen)) return null;
    // Een opname hoort bij het voorbeeld; na een andere soort tender past hij niet meer.
    if (o.invoer && o.invoer.tendersoort && o.invoer.tendersoort !== aankoop(state).tender) return null;
    return o;
  }
  function toonOpname(state) {
    var o = opnameVan(state);
    if (!o) return { ok: false, fout: 'Er is geen opname voor dit voorbeeld.' };
    var k = o.invoer && o.invoer.context && Array.isArray(o.invoer.gekozen) ? sleutelVan(o.invoer) : sleutel(state);
    neemOp(state, { sleutel: k, bron: 'opname', opgenomen: o.opgenomen, uitkomst: schoon(o.uitkomst), besluiten: {} });
    return { ok: true };
  }
  function naScherm(vorige, id, state) {
    if (id === 'indeling' || id === 'resultaat' || (vorige === 'aankoop' && id !== 'aankoop')) start(state);
  }

  // ---------------------------------------------------------------- weergave
  function knop(actie, tekst, id, soort, uit) {
    return '<button type="button" class="knop knop--' + (soort || 'secundair') + ' knop--klein" data-actie="' + actie + '"' + (id ? ' data-id="' + esc(id) + '"' : '') + (uit ? ' disabled' : '') + '>' + esc(tekst) + '</button>';
  }
  // Wat er nu speelt: bezig, fout, verouderd, opname, testdata. Op Niveau en op het resultaatscherm.
  // kort: op het resultaatscherm bovenaan. De foutmelding zelf staat daar alleen bij het kopje; bovenaan één regel met een link.
  function meldingen(state, kort) {
    var i = invoer(state), t = ts(state), k = i.body ? sleutelVan(i.body) : '', h = '';
    var eigenApi = apiAdres() !== STANDAARD_API ? ' <span class="r-klein">(via ' + esc(apiAdres()) + ')</span>' : '';
    if (t) {
      if (anderAdres(t)) h += '<div class="melding melding--waarschuwing ts-balk"><p>' + esc(anderAdres(t)) + '</p></div>';
      if (t.bron === 'opname') h += '<div class="melding melding--waarschuwing ts-balk"><p>Opname van een eerdere live run (' + esc(datumNl(t.opgenomen)) + ') voor dit voorbeeld; geen live run.</p></div>';
      if (t.uitkomst.mock) h += '<div class="melding melding--waarschuwing ts-balk"><p>Testdata (mock): geen echte uitvoer van een taalmodel.</p></div>';
    }
    if (k && bezig[k]) h += '<p class="ts-bezig">Tenderspecifieke eisen worden opgesteld&hellip; <span class="r-klein">dit duurt meestal 10 tot 30 seconden; u kunt gewoon verder.</span>' + eigenApi + '</p>';
    else if (k && fouten[k] && kort) h += '<p class="ts-foutkort">Tenderspecifieke eisen: ophalen mislukt. ' + knop('ts-naar', 'Bekijk de melding', '', 'link') + '</p>';
    else if (k && fouten[k]) {
      var o = opnameVan(state);
      h += '<div class="melding melding--fout ts-fout" role="alert"><p>' + esc(fouten[k]) + eigenApi + '</p><p>' + knop('ts-opnieuw', 'Opnieuw proberen') +
        (o && !(t && t.bron === 'opname') ? ' ' + knop('ts-opname', 'Toon opname van ' + datumNl(o.opgenomen)) : '') + '</p></div>';
    } else if (t && t.bron === 'opname' && k && t.sleutel === k) h += '<p>' + knop('ts-opnieuw', 'Nu live opstellen') + ' <span class="r-klein">Uw keuzes bij de opname vervallen dan.</span></p>';
    if (t && t.sleutel !== k && !(k && bezig[k])) {
      h += '<div class="melding melding--waarschuwing ts-verouderd"><p>Uw invoer is gewijzigd sinds deze eisen zijn opgesteld.' +
        (i.body ? ' ' + knop('ts-opnieuw', 'Opnieuw opstellen') + ' <span class="r-klein">Uw keuzes bij deze voorstellen vervallen dan.</span>' : '') + '</p></div>';
    }
    return h;
  }
  function statusHtml(state) {
    var kort = state.stap === 'resultaat', h = meldingen(state, kort), t = ts(state);
    if (t && h.indexOf('ts-foutkort') < 0) {
      var n = openAantal(state);
      h += '<p class="r-klein">' + t.uitkomst.eisen.length + ' voorstellen voor tenderspecifieke eisen' + (n ? ', ' + n + ' nog te beoordelen' : ', alle beoordeeld') + '.' +
        (state.stap === 'resultaat' ? ' ' + knop('ts-naar', 'Bekijk de voorstellen', '', 'link') : ' U vindt ze bij het resultaat.') + '</p>';
    }
    return h;
  }
  function statusBlok(state) { return '<div id="ts-status" class="print-verberg" aria-live="polite">' + statusHtml(state) + '</div>'; }

  function metisRegel(m, gewijzigd) {
    var vlaggen = lijst(m.vlaggen).slice();
    if (m.fout && vlaggen.indexOf('metis-fout') < 0) vlaggen.push('metis-fout');
    return '<p class="ts-metis">Metis: ' + esc(procent(m.kans)) +
      (vlaggen.length || m.vlag ? ' <span class="label label--uitzoeken ts-vlag">Controleer: ' + esc(vlaggen.map(function (v) { return VLAGGEN[v] || v; }).join('; ') || 'zie hoe opgesteld') + '</span>' : '') +
      (gewijzigd ? ' <span class="r-klein">de Metis-kans gold voor de oorspronkelijke tekst</span>' : '') + '</p>';
  }
  function vinkje(s) { return s && s.gecontroleerd === true ? ' <span class="ts-ok"><span aria-hidden="true">&#10003;</span> letterlijk gecontroleerd</span>' : ''; }
  function hoeHtml(e) {
    var h = '<details class="uitklap ts-hoe"><summary>Hoe opgesteld</summary><ol>';
    lijst(e.stappen).forEach(function (s) {
      h += '<li><strong>' + esc(s.label || s.id) + '</strong>';
      if (s.id === 'sjabloon') h += ': ' + esc(s.titel || 'geen vaste eis als voorbeeld');
      else if (s.id === 'redenering') h += ': ' + esc(s.tekst);
      else if (s.id === 'bron') h += ': ' + esc([s.titel, s.plaats].filter(Boolean).join(', ')) + (webUrl(s.url) ? ' (<a href="' + esc(s.url) + '" target="_blank" rel="noopener">bron openen</a>)' : '') + '<br>&ldquo;' + esc(s.citaat) + '&rdquo;' + vinkje(s);
      else h += ': &ldquo;' + esc(s.citaat) + '&rdquo;' + vinkje(s);
      h += '</li>';
    });
    h += '</ol>';
    var vragen = lijst((e.metis || {}).vragen);
    if (vragen.length) h += '<p><strong>Controle door Metis</strong> (hoe hoger, hoe beter)</p><ul>' + vragen.map(function (v) {
      return '<li>' + esc(v.vraag) + ' <strong>' + esc(procent(v.goed)) + '</strong>' + (v.vlag ? ' (controleer)' : '') + '</li>';
    }).join('') + '</ul>';
    return h + '</details>';
  }
  function kaart(r, uit) {
    var e = r.e, b = r.besluit, id = r.id, tekst = leden(r);
    var h = '<div class="kaart ts-kaart ts-kaart--' + esc(b.status) + '" data-ts="' + esc(id) + '"><div class="kaart__inhoud"><h3 class="ts-titel">' + esc(e.titel) +
      (b.status === 'aangenomen' ? ' <span class="label label--neutraal">Aangenomen</span>' : '') +
      (b.status === 'verwijderd' ? ' <span class="label label--neutraal">Verwijderd</span>' : '') +
      (b.tekst ? ' <span class="label label--neutraal">gewijzigd door u</span>' : '') + '</h3>';
    if (b.status === 'verwijderd') {
      return h + (b.reden ? '<p class="r-klein">Reden: ' + esc(b.reden) + '</p>' : '') + '<p>' + knop('ts-terug', 'Terugdraaien', id, '', uit) + '</p></div></div>';
    }
    h += b.tekst ? tekst.map(function (l) { return '<p>' + esc(l) + '</p>'; }).join('') : '<p>' + esc(e.tekst) + '</p>';
    h += metisRegel(e.metis || {}, !!b.tekst);
    if (!b.tekst) h += '<p class="r-klein">' + (e.meetwaarde ? '<strong>Meetwaarde:</strong> ' + esc(e.meetwaarde) + '<br>' : '') +
      '<strong>Bewijs:</strong> ' + esc(e.bewijs || 'niet opgegeven') + '<br><strong>Moment:</strong> ' + esc(e.moment || 'niet opgegeven') + '</p>';
    h += hoeHtml(e) + '<div class="ts-knoppen">';
    h += b.status === 'aangenomen'
      ? knop('ts-terug', 'Terugdraaien', id, '', uit) + knop('ts-artikel', 'Naar het artikel (aftekenen)', r.docId, 'link')
      : knop('ts-aannemen', 'Aannemen', id, 'primair', uit);
    h += '<details class="ts-actie"><summary class="knop knop--secundair knop--klein">Wijzigen</summary><label class="veld__label">Tekst van de eis (elk lid op een eigen regel)<textarea class="invoer ts-tekst" rows="' + Math.max(4, tekst.length * 2) + '">' + esc(tekst.join('\n')) + '</textarea></label>' + knop('ts-wijzig', 'Wijziging opslaan', id, '', uit) + '</details>';
    h += '<details class="ts-actie"><summary class="knop knop--secundair knop--klein">Verwijderen</summary><label class="veld__label">Reden (niet verplicht)<input type="text" class="invoer ts-reden"></label>' + knop('ts-verwijder', 'Voorstel verwijderen', id, '', uit) + '</details>';
    return h + '</div><p class="veld__fout ts-kaartfout" role="alert" hidden></p></div></div>';
  }
  function voetHtml(u) {
    var h = '', af = lijst(u.afgevallen), v = u.verbruik || {}, m = u.model || {};
    if (af.length) h += '<details class="uitklap ts-afgevallen"><summary>Niet opgenomen (' + af.length + ')</summary><ul>' + af.map(function (x) { return '<li><strong>' + esc(x.titel) + '</strong>: ' + esc(x.reden) + '</li>'; }).join('') + '</ul></details>';
    var delen = ['Model: ' + (m.chat || 'onbekend') + ', controle: ' + (m.signaal || 'onbekend')];
    if (v.chatAanroepen != null) delen.push(v.chatAanroepen + ' aanroepen taalmodel, ' + (v.metisAanroepen || 0) + ' Metis');
    if (v.energieWh != null) delen.push(String(v.energieWh).replace('.', ',') + ' Wh');
    if (v.co2Gram != null) delen.push(String(v.co2Gram).replace('.', ',') + ' g CO2');
    return h + '<p class="r-klein">' + esc(delen.join(' · ')) + '</p>';
  }
  function vakInhoud(state) {
    var h = '<h2>' + HOOFDSTUK + '</h2><p class="r-klein">' + INTRO + '</p>' + meldingen(state), t = ts(state);
    if (t) {
      var uit = loopt(state);
      h += volgorde(voorstellen(state)).map(function (r) { return kaart(r, uit); }).join('');
      if (!t.uitkomst.eisen.length) h += '<p>Er is geen voorstel overgebleven.</p>';
      return h + voetHtml(t.uitkomst);
    }
    var i = invoer(state);
    if (i.waarom === 'context') return h + '<p>Nog geen voorstellen: vul bij Uitbesteding context in (minstens ' + MIN_CONTEXT + ' tekens). <button type="button" class="knop knop--link knop--klein" data-ga="aankoop">Context invullen</button></p>';
    if (!i.body) return h + '<p>Nog geen voorstellen: vul eerst de soort tender en uw gegevens in.</p>';
    var k = sleutelVan(i.body);
    return h + (bezig[k] || fouten[k] ? '' : '<p>' + knop('ts-opnieuw', 'Voorstellen laten opstellen') + '</p>');
  }
  // Alleen op het scherm: het kopje met de voorstellen. Nooit in print of Word.
  function vakHtml(state) { return '<section id="ts-vak" class="ts-vak print-verberg" data-enter-blijf="1">' + vakInhoud(state) + '</section>'; }
  // Het enige dat een rapport over open voorstellen zegt.
  function openRegelTekst(state) {
    var n = openAantal(state);
    return n ? HOOFDSTUK + ': ' + n + (n === 1 ? ' voorstel' : ' voorstellen') + ' niet beoordeeld.' : '';
  }
  function openRegel(state) { var t = openRegelTekst(state); return '<p class="r-klein ts-openregel"' + (t ? '' : ' hidden') + '>' + esc(t) + '</p>'; }
  // Verantwoording onder een aangenomen artikel in het rapport en in Word met motivering.
  function verantwHtml(state, eis) {
    var x = eis.ts, e = x.voorstel, a = stap(e, 'aanleiding') || {}, b = stap(e, 'bron') || {}, red = stap(e, 'redenering');
    var niet = ' (niet letterlijk gecontroleerd)';
    return '<div class="r-verantw"><span><strong>Herkomst:</strong> voorgesteld door een taalmodel, aangenomen door de ambtenaar' + (x.wanneer ? ' op ' + esc(datumNl(x.wanneer)) : '') +
      (x.gewijzigd ? ', tekst gewijzigd door de ambtenaar' : '') + (x.herkomst ? '. <strong>Let op:</strong> ' + esc(x.herkomst) : '') + '.</span>' +
      (verouderd(state) ? '<span><strong>Let op:</strong> de invoer is gewijzigd nadat deze eis is opgesteld.</span>' : '') +
      '<span><strong>Aanleiding uit de context:</strong> &ldquo;' + esc(a.citaat) + '&rdquo;' + (a.gecontroleerd ? '' : niet) + '</span>' +
      '<span class="r-bron"><strong>Bron:</strong> ' + esc(bronRegel(e)) + (webUrl(b.url) ? ' (<a href="' + esc(b.url) + '" target="_blank" rel="noopener">' + esc(b.url) + '</a>)' : '') + '</span>' +
      '<span><strong>Citaat uit de bron:</strong> &ldquo;' + esc(b.citaat) + '&rdquo;' + (b.gecontroleerd ? '' : niet) + '</span>' +
      (red ? '<span><strong>Redenering:</strong> ' + esc(red.tekst) + '</span>' : '') +
      '<span><strong>Metis-kans:</strong> ' + esc(procent((e.metis || {}).kans)) + (x.gewijzigd ? ' (gold voor de oorspronkelijke tekst)' : '') + '</span></div>';
  }

  // ---------------------------------------------------------------- koppelen
  // Na een antwoord alleen onze eigen vakken bijwerken, zodat half getypte tekst elders blijft staan.
  function werkBij(state, alles) {
    if (typeof document === 'undefined') return;
    if (alles && scherm.ververs && scherm.el && scherm.el.isConnected) scherm.ververs();
    var s = document.getElementById('ts-status'), v = document.getElementById('ts-vak');
    if (s) s.innerHTML = statusHtml(state);
    if (v) v.innerHTML = vakInhoud(state);
    var tekst = openRegelTekst(state);
    Array.prototype.forEach.call(document.querySelectorAll('.e-rapport .ts-openregel'), function (p) { p.textContent = tekst; p.hidden = !tekst; });
  }
  function toonElement(el) {
    if (!el) return;
    for (var d = el.parentNode; d && d !== document; d = d.parentNode) if (d.tagName === 'DETAILS') d.open = true;
    el.scrollIntoView({ block: 'start' });
  }
  // el: het formulier van het scherm; ververs: tekent rapport, aftekenpaneel en downloads opnieuw (alleen op Resultaat).
  function koppel(el, state, app, ververs) {
    scherm = { el: el, ververs: ververs || null };
    if (!el || !el.addEventListener || el.__tsGekoppeld) return;
    el.__tsGekoppeld = true;
    el.addEventListener('click', function (ev) {
      var k = ev.target && ev.target.closest ? ev.target.closest('[data-actie^="ts-"]') : null;
      if (!k) return;
      ev.preventDefault();
      var actie = k.getAttribute('data-actie'), id = k.getAttribute('data-id'), vak = k.closest('.ts-kaart'), res;
      // Geen hash-links: die zouden de app naar een ander scherm sturen.
      if (actie === 'ts-naar') return toonElement(document.getElementById('ts-vak'));
      if (actie === 'ts-artikel') return toonElement(document.getElementById('r-art-' + id));
      if (actie === 'ts-opnieuw') return void start(state, { opnieuw: true });
      // Zolang er een verzoek loopt, vervallen keuzes straks toch: niets aannemen of wijzigen.
      if (loopt(state)) return;
      if (actie === 'ts-opname') res = toonOpname(state);
      else if (actie === 'ts-aannemen') res = aannemen(state, id);
      else if (actie === 'ts-wijzig') res = wijzigen(state, id, (vak.querySelector('.ts-tekst') || {}).value);
      else if (actie === 'ts-verwijder') res = verwijderen(state, id, (vak.querySelector('.ts-reden') || {}).value);
      else if (actie === 'ts-terug') res = terug(state, id);
      if (!res) return;
      if (!res.ok) { var m = vak && vak.querySelector('.ts-kaartfout'); if (m) { m.textContent = res.fout; m.hidden = false; } return; }
      var actieve = k.closest('details.ts-actie'); if (actieve) actieve.open = false;
      if (app && app.bewaar) app.bewaar();
      if (scherm.ververs) scherm.ververs();
      werkBij(state);
    });
  }

  CS.tenderspecifiek = { apiAdres: apiAdres, invoer: invoer, sleutel: sleutel, sleutelVan: sleutelVan, start: start, naScherm: naScherm, voorstellen: voorstellen, volgorde: volgorde,
    aannemen: aannemen, wijzigen: wijzigen, verwijderen: verwijderen, terug: terug, aangenomen: aangenomen, gekozenRij: gekozenRij, openAantal: openAantal, verouderd: verouderd,
    opnameVan: opnameVan, toonOpname: toonOpname, statusHtml: statusHtml, statusBlok: statusBlok, vakHtml: vakHtml, openRegel: openRegel, verantwHtml: verantwHtml, koppel: koppel,
    VLAGGEN: VLAGGEN, HOOFDSTUK: HOOFDSTUK, _reset: function () { bezig = {}; fouten = {}; laatste = ''; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = CS.tenderspecifiek;
})(typeof globalThis !== 'undefined' ? globalThis : this);
