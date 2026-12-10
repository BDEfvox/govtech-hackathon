// Nep-API om de tenderspecifieke eisen met de fixture (testdata) in de browser te zien. Geen test en geen taalmodel.
//   node tests/nep-tenderspecifiek.js [poort] [503]
// Open daarna: dist/index.html?api=http://127.0.0.1:8911#voorbeeld=zaaksysteem
const http = require('http'), fs = require('fs'), path = require('path');
const poort = Number(process.argv[2]) || 8911, stuk = process.argv[3] === '503';
http.createServer((q, a) => {
  a.setHeader('Access-Control-Allow-Origin', '*');
  a.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  a.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  if (q.method === 'OPTIONS') { a.writeHead(204); return a.end(); }
  a.setHeader('Content-Type', 'application/json');
  if (stuk) { a.writeHead(503); return a.end(JSON.stringify({ fout: 'GreenPT is niet ingesteld (nep)', code: 'nep' })); }
  a.end(fs.readFileSync(path.join(__dirname, 'fixtures', 'tenderspecifiek.json')));
}).listen(poort, '127.0.0.1', () => console.log('Nep-API op http://127.0.0.1:' + poort + (stuk ? ' (geeft 503)' : '')));
