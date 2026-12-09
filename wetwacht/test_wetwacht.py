# -*- coding: utf-8 -*-
import hashlib
import json
import os

import pytest

from wetwacht import besluiten, bronnen, koppel, koppeltabel

HIER = os.path.dirname(os.path.abspath(__file__))
FIX = os.path.join(HIER, 'fixtures')
EISEN = os.path.join(HIER, '..', 'contracten', 'regels', 'eisen.yaml')


def fx(naam):
    with open(os.path.join(FIX, naam), encoding='utf-8') as f:
        return f.read()


@pytest.fixture(scope='module')
def tabel():
    return koppeltabel.bouw()


@pytest.fixture
def voorstel():
    return {'id': 'VS-test', 'status': 'open', 'geraakte_eisen': [{'eis': 'voorwerp', 'sterkte': 'wet'}]}


def test_parse_bwb():
    s = bronnen.parse_bwb(fx('bwb-BWBR0032203.xml'), '2026-11-01')
    assert len(s) == 1 and s[0]['kenmerk'] == 'BWBR0032203' and s[0]['datum'] == '2026-11-06' and s[0]['soort'] == 'wet'
    assert bronnen.parse_bwb(fx('bwb-BWBR0032919.xml'))[0]['soort'] == 'amvb'
    assert len(bronnen.parse_bwb(fx('bwb-BWBR0032203.xml'))) == 3


def test_parse_rechtspraak():
    s = bronnen.parse_rechtspraak_atom(fx('rechtspraak-aanbestedingsrecht-2026-12-09.xml'))
    assert len(s) == 13
    assert 'ECLI:NL:RBMNE:2026:4009' in {x['kenmerk'] for x in s}
    m = bronnen.parse_rechtspraak_meta(fx('rechtspraak-meta-ECLI_NL_RBMNE_2026_4009.xml'))
    assert m['ecli'] == 'ECLI:NL:RBMNE:2026:4009' and m['rechtsgebied'] == 'civielRecht_aanbestedingsrecht'
    assert '2.32' in m['samenvatting']


def test_parse_bekendmakingen():
    xml = ('<searchRetrieveResponse xmlns="http://www.loc.gov/zing/srw/"><records><record><recordData><gzd>'
           '<dcterms:identifier xmlns:dcterms="http://purl.org/dc/terms/">stb-2026-300</dcterms:identifier>'
           '<dcterms:title xmlns:dcterms="http://purl.org/dc/terms/">Wijziging Aanbestedingswet 2012</dcterms:title>'
           '<dcterms:type xmlns:dcterms="http://purl.org/dc/terms/">wet</dcterms:type>'
           '<dcterms:modified xmlns:dcterms="http://purl.org/dc/terms/">2026-12-01</dcterms:modified>'
           '<behandeldDossier>36123</behandeldDossier><preferredUrl>https://zoek.example/stb-2026-300</preferredUrl>'
           '</gzd></recordData></record></records></searchRetrieveResponse>')
    s = bronnen.parse_bekendmakingen(xml)
    assert s[0]['soort'] == 'staatsblad' and s[0]['url'].endswith('stb-2026-300') and '36123' in s[0]['tekst']


def test_haal_fout_is_niet_gedraaid():
    r = bronnen.haal('http://127.0.0.1:9/', timeout=2)
    assert r['status'] == 'niet-gedraaid' and r['reden']


def test_koppeltabel_basis(tabel):
    assert tabel['wetten']['Aw']['bwb'] == 'BWBR0032203'
    assert 'voorwerp' in tabel['wetten']['Aw']['artikelen']['1.10']
    assert os.path.exists(koppeltabel.TABEL)


def test_ecli_2_32_koppelt(tabel):
    sig = next(s for s in bronnen.parse_rechtspraak_atom(fx('rechtspraak-aanbestedingsrecht-2026-12-09.xml'))
               if s['kenmerk'] == 'ECLI:NL:RBMNE:2026:4009')
    geraakt = koppel.koppel(sig, tabel)
    met_232 = {eid for eid, e in koppel.laad_eisen().items()
               if '2.32' in e['bron'] + e['motivering']['grondslag'].split('Artikelnummer niet')[0]}
    assert geraakt, 'Aw-eisen horen geraakt te zijn'
    if met_232:
        assert {g['eis'] for g in geraakt if g['sterkte'] == 'artikel'} == met_232
    else:  # in de huidige eisenset noemt geen eis art. 2.32: dan alleen wet-sterkte
        assert {g['sterkte'] for g in geraakt} == {'wet'}
        assert {g['eis'] for g in geraakt} == set(tabel['wetten']['Aw']['eisen'])
    assert all('Aw' in g['reden'] for g in geraakt)


def test_artikelsterkte_op_1_10(tabel):
    sig = bronnen.maak_signaal('uitspraak', 'Rechtspraak', 'ECLI:NL:X:1', 'Uitspraak', '2026-12-01', 'u',
                               'Artikel 1.10 Aw proportionaliteit.')
    sterkten = {g['eis']: g['sterkte'] for g in koppel.koppel(sig, tabel)}
    assert sterkten['voorwerp'] == 'artikel'


def test_voorstel_deterministisch(tabel):
    sig = bronnen.parse_bwb(fx('bwb-BWBR0032203.xml'), '2026-11-01')[0]
    bew = bronnen.laad_bewaking()
    a, b = koppel.maak_voorstel(sig, tabel, bew), koppel.maak_voorstel(sig, tabel, bew)
    assert a['id'] == b['id'] and a['status'] == 'open' and a['tendersoorten'] and a['niveaus']


def test_besluit_zonder_reden_faalt(tmp_path, voorstel):
    with pytest.raises(besluiten.BesluitFout):
        besluiten.beoordeel(voorstel, 'afgekeurd', 'A. Jurist', 'jurist', '  ', data_dir=str(tmp_path))
    assert besluiten.lees_log(str(tmp_path)) == []


def test_ai_of_onbekende_rol_niet_toegestaan(tmp_path, voorstel):
    d = str(tmp_path)
    for naam, rol in [('Claude', 'jurist'), ('A. Jurist', 'AI'), ('A. Jurist', 'stagiair'), ('Wetwacht', 'jurist')]:
        with pytest.raises(besluiten.BesluitFout):
            besluiten.beoordeel(voorstel, 'afgekeurd', naam, rol, 'reden', data_dir=d)
    with pytest.raises(besluiten.BesluitFout):
        besluiten.overneem('T1', 'x', 'GPT-5', 'Gemeente', 'reden', data_dir=d)


def test_goedkeuring_eist_actie_en_tekst(tmp_path, voorstel):
    d = str(tmp_path)
    with pytest.raises(besluiten.BesluitFout):
        besluiten.beoordeel(voorstel, 'goedgekeurd', 'A. Jurist', 'jurist', 'r', data_dir=d)
    with pytest.raises(besluiten.BesluitFout):
        besluiten.beoordeel(voorstel, 'goedgekeurd', 'A. Jurist', 'jurist', 'r', actie='wijzig', data_dir=d)
    rec = besluiten.beoordeel(voorstel, 'goedgekeurd', 'A. Jurist', 'jurist', 'r', actie='wijzig', tekst='Nieuwe tekst.', data_dir=d)
    assert rec['regelset_versie'].endswith('.1')
    ov = besluiten.laad_overlay(d)
    assert ov['versies'][0]['wijzigingen'][0]['tekst'] == 'Nieuwe tekst.'
    o = besluiten.overneem('T1', rec['regelset_versie'], 'B. Ambtenaar', 'Gemeente X', 'Past bij lopende tender', data_dir=d)
    assert o['type'] == 'ambtenaar-overname'
    with pytest.raises(besluiten.BesluitFout):
        besluiten.overneem('T1', '1999-01-01.1', 'B. Ambtenaar', 'Gemeente X', 'r', data_dir=d)
    assert besluiten.controleer_keten(d)[0]


def test_hashketen_breekt_bij_geknoei(tmp_path, voorstel):
    d = str(tmp_path)
    besluiten.beoordeel(voorstel, 'afgekeurd', 'A. Jurist', 'jurist', 'eerste', data_dir=d)
    besluiten.overneem('T1', besluiten.beoordeel(dict(voorstel, id='VS-2'), 'goedgekeurd', 'A. Jurist', 'jurist', 'r',
                                                 actie='nieuw', tekst='t', data_dir=d)['regelset_versie'],
                       'B. Ambtenaar', 'Gemeente X', 'ok', data_dir=d)
    assert besluiten.controleer_keten(d)[0]
    pad = os.path.join(d, 'besluiten.jsonl')
    regels = open(pad, encoding='utf-8').read().splitlines()
    rec = json.loads(regels[0])
    rec['reden'] = 'achteraf aangepast'
    regels[0] = json.dumps(rec, sort_keys=True)
    open(pad, 'w', encoding='utf-8').write('\n'.join(regels) + '\n')
    ok, melding = besluiten.controleer_keten(d)
    assert not ok and 'Regel 1' in melding


def test_hashketen_breekt_bij_verwijderen(tmp_path, voorstel):
    d = str(tmp_path)
    for i in range(3):
        besluiten.beoordeel(dict(voorstel, id='VS-%d' % i), 'afgekeurd', 'A. Jurist', 'jurist', 'r', data_dir=d)
    pad = os.path.join(d, 'besluiten.jsonl')
    regels = open(pad, encoding='utf-8').read().splitlines()
    open(pad, 'w', encoding='utf-8').write('\n'.join([regels[0], regels[2]]) + '\n')
    assert not besluiten.controleer_keten(d)[0]


def test_eisen_yaml_blijft_byte_gelijk(tmp_path, voorstel):
    voor = hashlib.sha256(open(EISEN, 'rb').read()).hexdigest()
    besluiten.beoordeel(voorstel, 'goedgekeurd', 'A. Jurist', 'jurist', 'r', actie='vervalt', data_dir=str(tmp_path))
    koppeltabel.bouw()
    from wetwacht import __main__ as cli
    cli.cmd_demo(None)
    assert hashlib.sha256(open(EISEN, 'rb').read()).hexdigest() == voor


def test_demo_gemarkeerd():
    from wetwacht import __main__ as cli
    cli.cmd_demo(None)
    md = open(os.path.join(HIER, 'demo', 'juristenwachtrij.md'), encoding='utf-8').read()
    assert 'DEMO' in md and 'J. Voorbeeld (demo)' in md
