// SMART-toets op de tekst van een eis, een reden en een nieuwe eis. Vaste regels (regex), geen taalmodel.
// De toets op de eistekst is dezelfde als contracten/regels/smart.py; wijzig ze op beide plekken tegelijk.
//   CS.smart.toets(tekst of lijst)   -> { norm, termijn, bewijs, open_plekken }
//   CS.smart.isSmart(uitslag)        -> norm en bewijs waar en geen open plekken
//   CS.smart.redenOk(reden)          -> minstens 20 tekens en 3 woorden
//   CS.smart.lijktOp(tekst, eisen)   -> ids van bestaande eisen die erop lijken (hoogste eerst, hoogstens 3)
//   CS.smart.botsing(tekst)          -> reden (tekst) als de eis tegen een beschermingseis ingaat, anders ''
(function (root) {
  var CS = root.CS = root.CS || {};

  var INVULLEN = /\[INVULLEN:[^\]]*\]/g;
  var EENHEID = '(?:%|procent|uur|uren|minuten|minuut|seconden|dagen|dag|werkdagen|weken|week|maanden|maand|kwartalen|kwartaal|jaar|jaren|' +
    'euro|€|km|kilometer|MB|GB|TB|bits?|dB|MHz|GHz|keer|maal|personen|medewerkers|procent)';
  var NORM = [
    new RegExp('\\b\\d+(?:[.,]\\d+)?\\s*' + EENHEID + '(?![A-Za-z])', 'i'),
    /\b(?:ISO|IEC|NEN|EN|NTA|ETSI|BIO|NIST|SOC\s*2|ENISA|ENS|FIPS|RFC|TLS)[\s/-]*\d*/i,
    /\b(?:BIO|NIS2|AVG|UAVG|Woo|Archiefwet|Aanbestedingswet|Aw|DORA|AI-verordening|Data Act)\b/,
    /\b[Aa]rt(?:ikel|ikelen|\.)\s*\d/,
    /\bBBN\s?[123]\b|\bSEAL[- ]?\d\b/i
  ];
  var TERMIJN = new RegExp('\\b(?:binnen|uiterlijk|termijn|termijnen|looptijd|jaarlijks|maandelijks|wekelijks|dagelijks|per\\s+(?:jaar|kwartaal|maand|week|dag|uur)|' +
    'na\\s+(?:afloop|beëindiging|ontvangst|melding|afloop)|bij\\s+(?:beëindiging|einde|ingang|afloop|aanvang)|voor\\s+(?:de\\s+)?(?:ingangsdatum|aanvang)|' +
    'onverwijld|direct|zo\\s+spoedig|ingangsdatum|einddatum|\\d+\\s*(?:uur|uren|dagen|werkdagen|weken|maanden|jaar|jaren|minuten))(?![A-Za-z0-9_])', 'i');
  var BEWIJS = /\b(?:verklaring|verklaart|certificaat|certificering|gecertificeerd|rapport|rapportage|audit|auditrapport|overzicht|logboek|logbestand|logging|test|testrapport|bewijs|bewijsstuk|attest|assurance|ISAE|SOC\s*2|pentest)\b/i;

  function tekstVan(t) { return Array.isArray(t) ? t.map(String).join('\n') : String(t == null ? '' : t); }

  function toets(tekst) {
    var t = tekstVan(tekst), schoon = t.replace(INVULLEN, ' ');
    return {
      norm: NORM.some(function (p) { return p.test(schoon); }),
      termijn: TERMIJN.test(schoon),
      bewijs: BEWIJS.test(schoon),
      open_plekken: (t.match(INVULLEN) || []).length
    };
  }
  function isSmart(u) { return !!(u && u.norm && u.bewijs && u.open_plekken === 0); }

  // Een reden telt pas als er echt iets staat: minstens 20 tekens en 3 woorden.
  function redenOk(reden) {
    var r = String(reden == null ? '' : reden).trim();
    return r.length >= 20 && r.split(/\s+/).filter(function (w) { return /[\p{L}\p{N}]/u.test(w); }).length >= 3;
  }

  // Vergelijking met bestaande eisen: gedeelde woorden (Dice) op titel en tekst. Alleen de woorden uit de eis zelf tellen mee.
  var STOP = {};
  ('de het een van voor met bij door aan als dat dit deze die dan ook niet wel zijn wordt worden heeft hebben moet moeten kan kunnen ' +
   'zich naar over uit tot zonder onder tussen binnen meer andere ander alle elke welke waar hun haar zijn leverancier opdrachtgever ' +
   'gegevens eisen eis dienst').split(' ').forEach(function (w) { STOP[w] = true; });
  function woorden(t) {
    var uit = {};
    String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(/[^a-z0-9]+/).forEach(function (w) {
      if (w.length > 3 && !STOP[w]) uit[w.replace(/(en|s|e)$/, '')] = true;
    });
    return Object.keys(uit);
  }
  function gelijkenis(a, b) {
    if (!a.length || !b.length) return 0;
    var set = {}; b.forEach(function (w) { set[w] = true; });
    var samen = a.filter(function (w) { return set[w]; }).length;
    return 2 * samen / (a.length + b.length);
  }
  // eisen: [{ id, titel, tekst: [..] }]; drempel 0,3.
  function lijktOp(tekst, eisen) {
    var w = woorden(tekst);
    return (eisen || []).map(function (e) { return { id: e.id, s: gelijkenis(w, woorden((e.titel || '') + ' ' + tekstVan(e.tekst))) }; })
      .filter(function (x) { return x.s >= 0.3; })
      .sort(function (a, b) { return b.s - a.s || (a.id < b.id ? -1 : 1); })
      .slice(0, 3).map(function (x) { return x.id; });
  }

  // Een eis die de bescherming opheft kan niet worden toegevoegd. Vaste zinsdelen; de beschermingseis gaat altijd voor.
  // Een ontkenning vlak voor het zinsdeel ("geen opslag buiten de EU") maakt het juist beschermend.
  var BOTS = [
    [/\b(?:opslag|verwerking|verwerken|opslaan|hosting|beheer)\b[^.;]{0,60}\bbuiten\s+(?:de\s+)?(?:eu|eer|europa|europese\s+unie|nederland)\b/, 'De eis laat gegevens of beheer buiten Europa toe. De beschermingseisen vragen Europese zeggenschap.'],
    [/\b(?:toegang|zeggenschap|beheer|sleutels?)\b[^.;]{0,60}\b(?:buitenlandse?\s+(?:overheid|instanties?|autoriteit\w*)|derde\s+landen?)\b/, 'De eis geeft een buitenlandse partij toegang of zeggenschap. Dat gaat tegen de beschermingseisen in.'],
    [/\b(?:geen|zonder|niet\s+nodig)\s+(?:eisen?\s+(?:aan|voor|over)\s+)?(?:exit|exitplan|exitstrategie|overstap\w*|migratie\w*|dataportabiliteit)\b/, 'De eis sluit exit uit. De eisen over exit gaan voor: u moet altijd kunnen overstappen.'],
    [/\b(?:geen|zonder)\s+(?:audit\w*|toezicht|controle\w*|logging|logboek\w*|verwerkersovereenkomst|bewerkersovereenkomst)\b/, 'De eis haalt toezicht of een verplichte afspraak weg. Dat gaat tegen de beschermingseisen in.'],
    [/\b(?:geen|zonder)\s+(?:versleuteling|encryptie|beveiliging|meldplicht|melding)\b/, 'De eis haalt een beveiligingsmaatregel weg. Dat gaat tegen de beschermingseisen in.'],
    [/\b(?:leverancier|aanbieder)\b[^.;]{0,40}\b(?:mag|mogen)\b[^.;]{0,60}\b(?:gegevens|data)\b[^.;]{0,60}\b(?:vrij\s+)?(?:gebruiken|delen|verkopen|doorgeven)\b/, 'De eis laat de leverancier vrij met uw gegevens omgaan. Dat gaat tegen de beschermingseisen in.'],
    [/\bde\s+beschermingseisen?\b[^.;]{0,40}\b(?:vervalt|vervallen|geldt\s+niet|gelden\s+niet|buiten\s+toepassing)\b|\b(?:vervallen|buiten\s+toepassing)\b[^.;]{0,40}\bbeschermingseisen?\b/, 'De eis zet een beschermingseis buiten werking. Haal die eis dan weg met een reden; voeg geen tegenstrijdige eis toe.'],
    [/\b(?:uitsluitend|alleen|enkel)\b[^.;]{0,30}\b(?:microsoft|azure|amazon|aws|google|oracle|salesforce)\b/, 'De eis schrijft een merk voor. Dat mag niet; een product mag meedoen als het aan alle eisen voldoet.']
  ];
  function zonder(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function botsing(tekst) {
    var t = zonder(tekstVan(tekst).replace(/\s+/g, ' '));
    for (var i = 0; i < BOTS.length; i++) {
      var m = BOTS[i][0].exec(t);
      if (!m) continue;
      // Ontkenning direct voor het zinsdeel: "geen opslag buiten de EU" beschermt juist.
      var voor = t.slice(Math.max(0, m.index - 25), m.index);
      if (i === 0 || i === 1 || i === 5) { if (/\b(?:geen|niet|nooit|verbod|verboden|zonder)\s+(?:\w+\s+){0,2}$/.test(voor) || /\b(?:geen|niet|nooit|verboden|zonder)\b/.test(m[0])) continue; }
      return BOTS[i][1];
    }
    return '';
  }

  // SHA-256 (synchroon) en de vaste JSON-vorm van wetwacht/besluiten.py (hash_van): gesorteerde sleutels, geen spaties, geen \u-codes.
  // Daarmee controleert de site de hashketen van een besluitenbestand zonder server.
  var K256 = [0x428a2f98,0x71374491,0xb5c0fbcf,0xe9b5dba5,0x3956c25b,0x59f111f1,0x923f82a4,0xab1c5ed5,0xd807aa98,0x12835b01,0x243185be,0x550c7dc3,0x72be5d74,0x80deb1fe,0x9bdc06a7,0xc19bf174,
    0xe49b69c1,0xefbe4786,0x0fc19dc6,0x240ca1cc,0x2de92c6f,0x4a7484aa,0x5cb0a9dc,0x76f988da,0x983e5152,0xa831c66d,0xb00327c8,0xbf597fc7,0xc6e00bf3,0xd5a79147,0x06ca6351,0x14292967,
    0x27b70a85,0x2e1b2138,0x4d2c6dfc,0x53380d13,0x650a7354,0x766a0abb,0x81c2c92e,0x92722c85,0xa2bfe8a1,0xa81a664b,0xc24b8b70,0xc76c51a3,0xd192e819,0xd6990624,0xf40e3585,0x106aa070,
    0x19a4c116,0x1e376c08,0x2748774c,0x34b0bcb5,0x391c0cb3,0x4ed8aa4a,0x5b9cca4f,0x682e6ff3,0x748f82ee,0x78a5636f,0x84c87814,0x8cc70208,0x90befffa,0xa4506ceb,0xbef9a3f7,0xc67178f2];
  function sha256(tekst) {
    var b = utf8Bytes(tekst), l = b.length, n = ((l + 9 + 63) >> 6) << 6, m = new Uint8Array(n);
    m.set(b); m[l] = 0x80;
    var bits = l * 8; for (var q = 0; q < 8; q++) m[n - 1 - q] = Math.floor(bits / Math.pow(2, 8 * q)) & 255;
    var h = [0x6a09e667,0xbb67ae85,0x3c6ef372,0xa54ff53a,0x510e527f,0x9b05688c,0x1f83d9ab,0x5be0cd19], w = new Array(64);
    function rr(x, c) { return (x >>> c) | (x << (32 - c)); }
    for (var o = 0; o < n; o += 64) {
      for (var t = 0; t < 16; t++) w[t] = ((m[o + 4 * t] << 24) | (m[o + 4 * t + 1] << 16) | (m[o + 4 * t + 2] << 8) | m[o + 4 * t + 3]) | 0;
      for (t = 16; t < 64; t++) {
        var s0 = rr(w[t - 15], 7) ^ rr(w[t - 15], 18) ^ (w[t - 15] >>> 3), s1 = rr(w[t - 2], 17) ^ rr(w[t - 2], 19) ^ (w[t - 2] >>> 10);
        w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
      }
      var a = h[0], bb = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], hh = h[7];
      for (t = 0; t < 64; t++) {
        var S1 = rr(e, 6) ^ rr(e, 11) ^ rr(e, 25), ch = (e & f) ^ (~e & g), t1 = (hh + S1 + ch + K256[t] + w[t]) | 0;
        var S0 = rr(a, 2) ^ rr(a, 13) ^ rr(a, 22), mj = (a & bb) ^ (a & c) ^ (bb & c), t2 = (S0 + mj) | 0;
        hh = g; g = f; f = e; e = (d + t1) | 0; d = c; c = bb; bb = a; a = (t1 + t2) | 0;
      }
      h = [(h[0] + a) | 0, (h[1] + bb) | 0, (h[2] + c) | 0, (h[3] + d) | 0, (h[4] + e) | 0, (h[5] + f) | 0, (h[6] + g) | 0, (h[7] + hh) | 0];
    }
    return h.map(function (x) { return ('00000000' + (x >>> 0).toString(16)).slice(-8); }).join('');
  }
  function utf8Bytes(s) {
    var u = unescape(encodeURIComponent(s)), b = new Uint8Array(u.length);
    for (var i = 0; i < u.length; i++) b[i] = u.charCodeAt(i);
    return b;
  }
  function vasteJson(x) {
    if (Array.isArray(x)) return '[' + x.map(vasteJson).join(',') + ']';
    if (x && typeof x === 'object') return '{' + Object.keys(x).sort().map(function (k) { return JSON.stringify(k) + ':' + vasteJson(x[k]); }).join(',') + '}';
    return JSON.stringify(x === undefined ? null : x);
  }
  function hashVan(rec) {
    var kern = {}; Object.keys(rec).forEach(function (k) { if (k !== 'hash') kern[k] = rec[k]; });
    return sha256(vasteJson(kern));
  }

  CS.smart = { toets: toets, isSmart: isSmart, redenOk: redenOk, lijktOp: lijktOp, botsing: botsing, sha256: sha256, vasteJson: vasteJson, hashVan: hashVan };
})(typeof globalThis !== 'undefined' ? globalThis : this);
