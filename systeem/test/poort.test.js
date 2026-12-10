import { test } from 'node:test';
import assert from 'node:assert/strict';
import { poort, wachtwoordUitKop } from '../src/worker/poort.js';

const WW = 'geheim-voor-test';
const basic = (gebruiker, wachtwoord) => `Basic ${Buffer.from(`${gebruiker}:${wachtwoord}`).toString('base64')}`;
const verzoek = (kop, method = 'GET') => new Request('https://voorbeeld.test/systeem/', {
  method, headers: kop ? { authorization: kop } : {},
});

test('wachtwoordUitKop leest het wachtwoord, ook met dubbelepunt erin', () => {
  assert.equal(wachtwoordUitKop(basic('wie-dan-ook', 'a:b')), 'a:b');
  assert.equal(wachtwoordUitKop(basic('', WW)), WW);
  assert.equal(wachtwoordUitKop(null), null);
  assert.equal(wachtwoordUitKop('Bearer abc'), null);
  assert.equal(wachtwoordUitKop('Basic !!!'), null);
  assert.equal(wachtwoordUitKop(`Basic ${Buffer.from('zonder-dubbelepunt').toString('base64')}`), null);
});

test('zonder ingesteld wachtwoord laat de poort alles door', () => {
  assert.equal(poort(verzoek(null), undefined), null);
  assert.equal(poort(verzoek(null), ''), null);
});

test('juist wachtwoord mag door, gebruikersnaam maakt niet uit', () => {
  assert.equal(poort(verzoek(basic('x', WW)), WW), null);
  assert.equal(poort(verzoek(basic('jury', WW)), WW), null);
});

test('geen of fout wachtwoord geeft 401 met Basic-uitdaging', async () => {
  for (const kop of [null, basic('x', 'fout'), basic('x', `${WW}x`), basic('x', WW.slice(0, -1))]) {
    const antwoord = poort(verzoek(kop), WW);
    assert.equal(antwoord.status, 401);
    assert.match(antwoord.headers.get('www-authenticate'), /^Basic realm="/);
    assert.equal(antwoord.headers.get('cache-control'), 'no-store');
    assert.equal(await antwoord.text(), 'Wachtwoord nodig.');
  }
});

test('CORS-preflight (OPTIONS) mag altijd door', () => {
  assert.equal(poort(verzoek(null, 'OPTIONS'), WW), null);
});

test('extra koppen (CORS voor de API) komen mee op de 401', () => {
  const antwoord = poort(verzoek(null), WW, { 'access-control-allow-origin': '*' });
  assert.equal(antwoord.headers.get('access-control-allow-origin'), '*');
});
