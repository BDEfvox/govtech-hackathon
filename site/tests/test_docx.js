// docx.js: eigen zip-schrijver (zonder compressie) en een echt OOXML-bestand met naam en kleur van de organisatie.
global.window = global;
var cp = require('child_process'), fs = require('fs'), os = require('os'), path = require('path');
require('../js/docx.js');
var D = CS.docx, fout = 0, ok = 0;
function is(w, tekst) { if (w) ok++; else { fout++; console.log('MISLUKT: ' + tekst); } }

is(D.crc32(new TextEncoder().encode('123456789')) === 0xCBF43926, 'crc32 van 123456789');
is(D.kleurHex('#aa11BB') === 'AA11BB' && D.kleurHex('') === '154273' && D.kleurHex('rood') === '154273' && D.kleurHex('#12345') === '154273' && D.STANDAARD === '#154273', 'kleur: eigen kleur of standaard #154273');

// Rapport-HTML naar blokken
var blokken = D.vanHtml('<article><header><div>Gemeente X</div><div>Concept</div></header><h1>Titel &amp; meer</h1><p>Een <strong>vette</strong> en <em>schuine</em> zin.</p>' +
  '<h2>Kop</h2><ul><li>een</li><li>twee</li></ul><ol><li>eerste</li><li>tweede</li></ol><table><tr><th>K</th><td>waarde</td></tr><tr><td>a</td><td>b</td></tr></table>' +
  '<details><summary>Ingeklapt</summary><h3>Sub</h3><ul><li>binnen</li></ul></details></article>');
var soorten = blokken.map(function (b) { return b.soort; }).join(',');
is(soorten === 'p,p,h1,p,h2,li,li,li,li,tabel,p,h3,li', 'blokken: ' + soorten);
is(blokken[2].runs[0].t === 'Titel & meer', 'blokken: entiteit &amp; omgezet');
is(blokken[3].runs.some(function (r) { return r.b && r.t === 'vette'; }) && blokken[3].runs.some(function (r) { return r.i && r.t === 'schuine'; }), 'blokken: vet en schuin');
is(blokken[7].runs[0].t === '1. ' && blokken[8].runs[0].t === '2. ', 'blokken: genummerde lijst');
is(blokken[9].rijen.length === 2 && blokken[9].rijen[0][0].kop && blokken[9].rijen[0][1].runs[0].t === 'waarde', 'blokken: tabel met kop');

// Een bestand maken
var bytes = D.maak({ titel: 'Rapport <test> & meer', organisatie: 'Gemeente Utrecht & Co', kleur: '#B01C2E', status: 'Concept', demo: true,
  blokken: blokken.concat([{ soort: 'p', runs: [{ t: 'Steenkool\u0001 en é€ <b>', b: false, i: false }] }]) });
is(bytes instanceof Uint8Array && bytes[0] === 0x50 && bytes[1] === 0x4b, 'begint met PK');
var dir = fs.mkdtempSync(path.join(os.tmpdir(), 'docx-')), bestand = path.join(dir, 'test.docx');
fs.writeFileSync(bestand, bytes);
var py = [
  'import sys,zipfile,xml.dom.minidom as m',
  'z=zipfile.ZipFile(sys.argv[1])',
  'assert z.testzip() is None',
  'assert all(i.compress_type==zipfile.ZIP_STORED for i in z.infolist()),"gecomprimeerd"',
  'for n in z.namelist(): m.parseString(z.read(n))',
  'print(",".join(z.namelist()))',
  'print(z.read("word/header1.xml").decode().replace("\\n"," "))',
  'print(z.read("word/styles.xml").decode().count("B01C2E"))',
].join('\n');
var r = cp.spawnSync('python3', ['-I', '-c', py, bestand], { encoding: 'utf8' });
if (r.status !== 0) { is(false, 'zip en XML kloppen: ' + r.stderr.split('\n').slice(-3).join(' ')); }
else {
  var regels = r.stdout.split('\n');
  is(regels[0] === '[Content_Types].xml,_rels/.rels,word/_rels/document.xml.rels,word/document.xml,word/styles.xml,word/header1.xml,word/footer1.xml,docProps/core.xml,docProps/app.xml', 'onderdelen van het pakket: ' + regels[0]);
  is(regels[1].indexOf('Gemeente Utrecht &amp; Co') > 0 && regels[1].indexOf('B01C2E') > 0 && regels[1].indexOf('Concept') > 0 && regels[1].indexOf('Demo') > 0, 'kop met naam, kleur, status en demo');
  is(Number(regels[2]) >= 3, 'stijlen gebruiken de kleur van de organisatie');
}
// Standaardkleur
var r2 = cp.spawnSync('python3', ['-I', '-c', 'import sys,zipfile;z=zipfile.ZipFile(sys.argv[1]);print(z.read("word/styles.xml").decode().count("154273"), z.read("word/header1.xml").decode().count("154273"))', (function () { var f = path.join(dir, 'std.docx'); fs.writeFileSync(f, D.maak({ organisatie: 'X', blokken: [] })); return f; })()], { encoding: 'utf8' });
is(/^[1-9]\d* [1-9]\d*/.test(r2.stdout), 'zonder kleur: standaard 154273 (' + r2.stdout.trim() + ')');

// Met python-docx (als die er is): echte tekst terug, koppen, tabel
var pd = cp.spawnSync('python3', ['-I', '-c', [
  'import sys',
  'try:',
  '    import docx',
  'except ImportError:',
  '    print("GEEN"); sys.exit(0)',
  'd=docx.Document(sys.argv[1])',
  'print("KOP:"+d.sections[0].header.paragraphs[0].text)',
  'print("H1:"+str(sum(1 for p in d.paragraphs if p.style.name.lower()=="heading 1")))',
  'print("TABEL:"+str(len(d.tables))+"x"+str(len(d.tables[0].rows)))',
  'print("TEKST:"+"|".join(p.text for p in d.paragraphs))',
].join('\n'), bestand], { encoding: 'utf8' });
if (pd.stdout.indexOf('GEEN') === 0) console.log('(python-docx niet aanwezig: alleen de pakketcontrole is gedaan)');
else {
  is(pd.status === 0 && /KOP:Gemeente Utrecht & Co/.test(pd.stdout), 'python-docx leest de kop: ' + (pd.stderr || pd.stdout).split('\n')[0]);
  is(/H1:1/.test(pd.stdout) && /TABEL:1x2/.test(pd.stdout) && /Titel & meer/.test(pd.stdout) && /• een/.test(pd.stdout), 'python-docx: kop, tabel, lijst en tekst');
  is(pd.stdout.indexOf('\u0001') < 0 && pd.stdout.indexOf('Steenkool en é€ <b>') > 0, 'tekens die XML niet toestaat zijn weg, < en & blijven tekst');
}
// Echte inhoud: de zip ook zonder Python te lezen (centrale directory)
var dv = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength), eind = bytes.length - 22;
is(dv.getUint32(eind, true) === 0x06054b50 && dv.getUint16(eind + 10, true) === 9, 'centrale directory met 9 bestanden');
fs.rmSync(dir, { recursive: true, force: true });

console.log(ok + ' geslaagd, ' + fout + ' mislukt');
process.exit(fout ? 1 : 0);
