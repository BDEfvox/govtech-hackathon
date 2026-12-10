'use strict';
// Draait alle test_*.js bestanden in sites/wizard/tests/ in een eigen proces en geeft een overzicht.
var fs = require('fs');
var path = require('path');
var cp = require('child_process');

var testsDir = __dirname;
var siteDir = path.join(__dirname, '..');
var bestanden = fs.readdirSync(testsDir)
  .filter(function (f) { return /^test_.*\.js$/.test(f); })
  .sort();

var geslaagd = 0;
var mislukt = 0;
var beginTotaal = Date.now();

bestanden.forEach(function (naam) {
  var begin = Date.now();
  var res = cp.spawnSync(process.execPath, [path.join(testsDir, naam)], {
    cwd: siteDir,
    encoding: 'utf8'
  });
  var duur = Date.now() - begin;
  if (res.status === 0) {
    geslaagd++;
    console.log('ok   ' + naam + ' (' + duur + ' ms)');
  } else {
    mislukt++;
    console.log('FOUT ' + naam + ' (code ' + (res.status == null ? res.signal : res.status) + ', ' + duur + ' ms)');
    var uit = ((res.stdout || '') + '\n' + (res.stderr || '')).trim();
    if (uit) console.log(uit.split('\n').map(function (r) { return '     ' + r; }).join('\n'));
  }
});

var totaalDuur = Date.now() - beginTotaal;
console.log('Totaal: ' + geslaagd + '/' + bestanden.length + ' bestanden geslaagd' +
  (mislukt ? ', ' + mislukt + ' mislukt' : '') + ' (' + totaalDuur + ' ms)');
if (mislukt) process.exitCode = 1;
