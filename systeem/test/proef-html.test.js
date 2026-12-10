import test from 'node:test';
import assert from 'node:assert/strict';
import { bronLinkHtml, profielGeschiedenisHtml } from '../ui/proef/proef-html.js';

test('profielgeschiedenis toont niveaus uit een opname als tekst', () => {
  const opname = {
    meetbaar: { profiel: { 'SOV-1': { geschiedenis: [{ van: '<img onerror>', naar: '<em>4</em>', reden: 'Proef', door: 'Ambtenaar' }] } } },
  };
  const html = profielGeschiedenisHtml(opname.meetbaar.profiel['SOV-1']);
  assert.equal(html, '<span class="pf-rk">SEAL-&lt;img onerror&gt; → SEAL-&lt;em&gt;4&lt;/em&gt;: Proef (Ambtenaar)</span>');
});

test('bronlinks gebruiken HTTP of HTTPS en ontsnappen de URL in het attribuut', () => {
  assert.match(bronLinkHtml('https://voorbeeld.nl/bron?a=1&b=2'), /href="https:\/\/voorbeeld.nl\/bron\?a=1&amp;b=2"/);
  assert.match(bronLinkHtml('http://voorbeeld.nl/bron'), /href="http:\/\/voorbeeld.nl\/bron"/);
  assert.equal(bronLinkHtml('file:///bron'), '');
  assert.equal(bronLinkHtml('onbekend'), '');
});
