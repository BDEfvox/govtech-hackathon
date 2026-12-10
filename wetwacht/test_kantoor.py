# -*- coding: utf-8 -*-
"""Tests van de Kantoor-koppeling: besluitenbestand toepassen, exporteren naar de site. Geen netwerk."""
import json
import os
import shutil

import pytest
import yaml

from wetwacht import __main__ as cli, besluiten, kantoor

HIER = os.path.dirname(os.path.abspath(__file__))
REGELS = os.path.join(HIER, '..', 'contracten', 'regels')


@pytest.fixture
def regels(tmp_path):
    d = tmp_path / 'regels'
    d.mkdir()
    for n in ('eisen.yaml', 'goedkeuring.yaml', 'eisen-kantoor.yaml'):
        shutil.copy(os.path.join(REGELS, n), d / n)
    return str(d)


def besluit(nr, vorige, **kw):
    b = {'id': 'b%d' % nr, 'tijdstip': '2026-12-10T10:00:00Z', 'jurist': {'naam': 'Mr. Test Jurist', 'rol': 'jurist'},
         'type': 'eis-status', 'aanvraagId': 'org|t', 'puntId': 'p1', 'eisId': 'begrippen', 'besluit': 'goedgekeurd',
         'reden': 'Getoetst aan de wet.', 'bereik': 'iedereen', 'vorige_hash': vorige}
    b.update(kw)
    b['hash'] = besluiten.hash_van(b)
    return b


def bestand(tmp_path, lijst, naam='kb.json', demo=False):
    p = tmp_path / naam
    p.write_text(json.dumps({'soort': 'kantoor-besluiten', 'versie': 2, 'datum': '2026-12-10', 'demo': demo, 'besluiten': lijst}))
    return str(p)


def lees(regels, naam):
    return yaml.safe_load(open(os.path.join(regels, naam), encoding='utf-8'))


def verwerk(p, regels, tmp_path):
    return kantoor.verwerk_besluiten(p, regels, str(tmp_path / 'status.js'))


def test_startstand_alle_141_concept():
    g = lees(REGELS, 'goedkeuring.yaml')
    assert len(g['eisen']) == 141 and {e['status'] for e in g['eisen'].values()} == {'concept'}
    assert g['demo'] is False and lees(REGELS, 'eisen-kantoor.yaml')['eisen'] == []


def test_goedkeuring_iedereen_wijzigt_database(regels, tmp_path):
    b = besluit(1, besluiten.GENESIS)
    r = verwerk(bestand(tmp_path, [b]), regels, tmp_path)
    g = lees(regels, 'goedkeuring.yaml')
    assert r['database_gewijzigd'] and g['versie'] == 2
    e = g['eisen']['begrippen']
    assert e['status'] == 'goedgekeurd' and e['goedkeurder'] == {'naam': 'Mr. Test Jurist', 'rol': 'jurist'} and e['reden']
    assert sum(1 for x in g['eisen'].values() if x['status'] == 'goedgekeurd') == 1
    assert '"status":"goedgekeurd"' in (tmp_path / 'status.js').read_text()


def test_bereik_tender_verandert_database_niet(regels, tmp_path):
    voor = open(os.path.join(regels, 'goedkeuring.yaml'), encoding='utf-8').read()
    r = verwerk(bestand(tmp_path, [besluit(1, besluiten.GENESIS, bereik='tender')]), regels, tmp_path)
    assert not r['database_gewijzigd'] and r['verwerkt'] == 1
    g = lees(regels, 'goedkeuring.yaml')
    assert g['versie'] == 1 and g['eisen'] == yaml.safe_load(voor)['eisen']


def test_twee_keer_verwerken_is_idempotent(regels, tmp_path):
    p = bestand(tmp_path, [besluit(1, besluiten.GENESIS)])
    verwerk(p, regels, tmp_path)
    r = verwerk(p, regels, tmp_path)
    assert r['verwerkt'] == 0 and r['overgeslagen'] == 1 and lees(regels, 'goedkeuring.yaml')['versie'] == 2


def test_nieuwe_eis_komt_in_eisen_kantoor(regels, tmp_path):
    n = {'id': 'kantoor-001', 'titel': 'Test', 'tekst': ['Leverancier levert binnen 5 dagen een rapport.'], 'hoofdstuk': 'Algemeen', 'niveaus': [2, 3], 'tendersoorten': [], 'bron': 'test'}
    verwerk(bestand(tmp_path, [besluit(1, besluiten.GENESIS, type='toevoegen', eisId=None, nieuweEis=n)]), regels, tmp_path)
    k = lees(regels, 'eisen-kantoor.yaml')
    assert [e['id'] for e in k['eisen']] == ['kantoor-001'] and k['versie'] == 2
    assert lees(regels, 'goedkeuring.yaml')['eisen']['kantoor-001']['status'] == 'goedgekeurd'
    assert 'kantoor-001' in (tmp_path / 'status.js').read_text()


def test_afkeuring_toevoegen_laat_database_staan(regels, tmp_path):
    n = {'id': 'kantoor-001', 'titel': 'T', 'tekst': 'x'}
    r = verwerk(bestand(tmp_path, [besluit(1, besluiten.GENESIS, type='toevoegen', besluit='afgekeurd', nieuweEis=n)]), regels, tmp_path)
    assert not r['database_gewijzigd'] and lees(regels, 'eisen-kantoor.yaml')['eisen'] == []


@pytest.mark.parametrize('wijzig', [
    {'reden': ''}, {'jurist': {'naam': 'Claude', 'rol': 'jurist'}}, {'jurist': {'naam': 'A. Jansen', 'rol': 'ambtenaar'}},
    {'jurist': {'naam': '', 'rol': 'jurist'}}, {'eisId': 'bestaat-niet'},
])
def test_ongeldig_besluit_wordt_geweigerd_en_niets_geschreven(regels, tmp_path, wijzig):
    voor = open(os.path.join(regels, 'goedkeuring.yaml'), encoding='utf-8').read()
    with pytest.raises(kantoor.KantoorFout):
        verwerk(bestand(tmp_path, [besluit(1, besluiten.GENESIS, **wijzig)]), regels, tmp_path)
    assert open(os.path.join(regels, 'goedkeuring.yaml'), encoding='utf-8').read() == voor


def test_geknoeide_hash_en_verbroken_keten(regels, tmp_path):
    b = besluit(1, besluiten.GENESIS)
    b['reden'] = 'achteraf aangepast'
    with pytest.raises(kantoor.KantoorFout, match='hash'):
        verwerk(bestand(tmp_path, [b]), regels, tmp_path)
    b1 = besluit(1, besluiten.GENESIS)
    b2 = besluit(2, 'x' * 64, eisId='voorwerp')
    with pytest.raises(kantoor.KantoorFout, match='keten'):
        verwerk(bestand(tmp_path, [b1, b2]), regels, tmp_path)


def test_tweede_bestand_moet_aansluiten(regels, tmp_path):
    b1 = besluit(1, besluiten.GENESIS)
    verwerk(bestand(tmp_path, [b1], 'a.json'), regels, tmp_path)
    b2 = besluit(2, b1['hash'], eisId='voorwerp', besluit='afgekeurd')
    verwerk(bestand(tmp_path, [b2], 'b.json'), regels, tmp_path)
    g = lees(regels, 'goedkeuring.yaml')
    assert g['eisen']['voorwerp']['status'] == 'afgekeurd' and g['versie'] == 3
    los = besluit(3, besluiten.GENESIS, eisId='duur')
    with pytest.raises(kantoor.KantoorFout, match='sluit niet aan'):
        verwerk(bestand(tmp_path, [los], 'c.json'), regels, tmp_path)


def test_demobestand_markeert_stand_als_demo(regels, tmp_path):
    verwerk(bestand(tmp_path, [besluit(1, besluiten.GENESIS)], demo=True), regels, tmp_path)
    assert lees(regels, 'goedkeuring.yaml')['demo'] is True and '"demo":true' in (tmp_path / 'status.js').read_text()


def test_goedgekeurd_zonder_naam_in_goedkeuring_breekt_bouw():
    import maak_eisenstatus
    with pytest.raises(ValueError):
        maak_eisenstatus.bouw([{'id': 'a', 'tekst': 'x'}], {'eisen': {'a': {'status': 'goedgekeurd'}}})


def test_cli_verwerk_besluiten_weigert_kapot_bestand(tmp_path, capsys):
    p = tmp_path / 'kapot.json'
    p.write_text('{niet json')
    assert cli.main(['verwerk-besluiten', str(p)]) == 1 and 'Geweigerd' in capsys.readouterr().out


def test_exporteer_site(tmp_path):
    uit = tmp_path / 'w.js'
    leeg = tmp_path / 'leeg'
    leeg.mkdir()
    assert cli.main(['exporteer-site', '--uit', str(uit), '--data', str(leeg)]) == 0   # zonder data: demo
    tekst = uit.read_text(encoding='utf-8')
    doc = json.loads(tekst[tekst.index('CS.wetwacht = ') + 14:tekst.rindex('};') + 1])
    assert doc['demo'] is True and doc['voorstellen']
    assert all(set(v) == {'id', 'bron', 'titel', 'link', 'datum', 'eisen', 'status'} and v['status'] == 'open' for v in doc['voorstellen'])


def test_bewaking_en_koppeltabel_kennen_europese_bronnen():
    from wetwacht import bronnen, koppeltabel
    bew = bronnen.laad_bewaking()
    assert {x['afkorting'] for x in bew['eur_lex']} == {'AVG', 'NIS2', 'Data Act', 'AI Act'} and bew['hof_van_justitie']
    afk = {w[0] for w in koppeltabel.WETTEN}
    assert {'AVG', 'NIS2', 'Data Act', 'AI Act', 'HvJ EU'} <= afk
    t = koppeltabel.laad()
    assert 'Data Act' in t['wetten'] and 'AI Act' in t['wetten']
