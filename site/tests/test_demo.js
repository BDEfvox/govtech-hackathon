'use strict';
var assert = require('assert');
var path = require('path');
['hulp', 'organisaties', 'catalogus-algemeen', 'catalogus-gemeente', 'catalogus-rijk', 'regels', 'combinatieregels', 'indeling', 'tendersoorten', 'sjabloon-teksten', 'sjabloon', 'casussen'].forEach(function (f) {
  require(path.join(__dirname, '..', 'js', f + '.js'));
});
var CS = globalThis.CS, I = CS.indeling, S = CS.sjabloon;
var NIV = ['seal0', 'seal1', 'seal2', 'seal3', 'seal4'];

function model(id) {
  var c = CS.casussen.filter(function (x) { return x.id === id; })[0];
  assert.ok(c, id + ' bestaat');
  var kolommen = I.kolommenUitBestand({ bladen: [{ naam: 'Casus', kolommen: c.kolommen }] });
  var state = {
    aankoop: { naam: c.titel, organisatie: c.organisatie, organisatieGroep: c.organisatieGroep, bestuurslaag: c.bestuurslaag, kritikaliteit: c.kritikaliteit, tender: c.tender, kenmerken: [] },
    kolommen: kolommen, verplaatsingen: {}, aanpassingen: {}
  };
  var sm = I.samenvatting(state), n = 0;
  S.compartimenten(state).forEach(function (comp) { n += S.eisen(state, comp).length; });
  return { sm: sm, eisen: n, hoogste: sm.hoogste };
}

var a = model('denhaag-edepot-openbaar'), b = model('denhaag-edepot-burgerdossiers');
console.log('casus 1 openbaar: hoogste ' + a.hoogste + ', eisen ' + a.eisen);
console.log('casus 2 burgerdossiers: hoogste ' + b.hoogste + ', eisen ' + b.eisen);
assert.ok(NIV.indexOf(b.hoogste) > NIV.indexOf(a.hoogste), 'casus 2 heeft hoger hoogste niveau');
assert.ok(b.eisen > a.eisen, 'casus 2 heeft meer eisen');
console.log('2 tests geslaagd');
