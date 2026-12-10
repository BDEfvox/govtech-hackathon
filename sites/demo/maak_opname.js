// Maakt js/open-plekken-opname.js uit de opnames van eerdere live runs (systeem/ui/proef/). Draai: node sites/demo/maak_opname.js
const fs = require('fs'), path = require('path');
const proef = path.join(__dirname, '..', '..', 'systeem', 'ui', 'proef');
const korter = (t, n) => (t && t.length > n ? t.slice(0, n - 1) + '…' : t || '');
const kandidaat = (k) => ({ waarde: k.waarde, citaat: korter(k.citaat, 400), toelichting: '', label: k.label || '',
  bron: k.bron ? { titel: k.bron.titel, plaats: k.bron.plaats || '', url: /^https?:/.test(k.bron.url || '') ? k.bron.url : '' } : null,
  citaatInBron: !!(k.controles && k.controles.citaatInBron), waardeInCitaat: !(k.controles && k.controles.waardeInCitaat === false),
  kans: k.metis && typeof k.metis.kans === 'number' ? k.metis.kans : null });
const vlag = (f) => ({ code: f.code, kans: f.kans, uitleg: f.uitleg || '' });
const uit = {};
for (const [sleutel, bestand] of [['zaaksysteem', 'meetbaar-zaaksysteem-saas.json'], ['bag', 'meetbaar-bag-purmerend.json']]) {
  const o = JSON.parse(fs.readFileSync(path.join(proef, bestand), 'utf8')), m = o.meetbaar;
  if (o.mock) throw new Error(bestand + ' is een mock');
  uit[sleutel] = {
    datum: new Date(o.gemaakt).toLocaleDateString('nl-NL', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Amsterdam' }),
    casus: m.casus.naam + ' (SEAL-' + m.casus.niveau + (m.casus.voorbeeld ? ', verzonnen voorbeeld' : '') + ')',
    run: {
      mock: false, fouten: { chat: m.ai.fouten || 0, metis: (m.metis && m.metis.fouten) || 0 },
      voorstellen: m.voorstellen.map((v) => Object.assign(kandidaat(v), { id: v.id, naam: v.naam, geenMetis: '',
        vlaggen: ((v.signalen && v.signalen.vlaggen) || []).map(vlag), alternatieven: (v.alternatieven || []).map(kandidaat),
        gebruiktIn: (v.gebruiktIn || []).map((g) => ({ clausuleId: g.clausuleId, plekNr: g.plekNr })) })),
      clausules: m.clausules.map((c) => ({ id: c.id, titel: c.titel, tekst: [], openPlekken: c.openPlekken.map((p) => ({ nr: p.nr, voorstelId: p.voorstelId || null })),
        gecontroleerd: !!(c.signalen && c.signalen.bron === 'metis'), vlaggen: ((c.signalen && c.signalen.vlaggen) || []).map(vlag), kansen: c.metis || null }))
    }
  };
}
const js = '// GEGENEREERD door sites/demo/maak_opname.js uit systeem/ui/proef/. Opnames van eerdere live runs: alleen om te bekijken.\n' +
  '(function (root) { (root.CS = root.CS || {}).openPlekkenOpname = ' + JSON.stringify(uit) + ';\n})(typeof globalThis !== \'undefined\' ? globalThis : this);\n';
fs.writeFileSync(path.join(__dirname, 'js', 'open-plekken-opname.js'), js);
console.log(js.length, 'tekens');
