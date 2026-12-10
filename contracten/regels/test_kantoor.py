# -*- coding: utf-8 -*-
"""Tests: SMART-toets, goedkeuring.yaml, eisen-kantoor.yaml in selecteer.py, en de bouw van eisen-status.js."""
import json
import os
import sys

import yaml

import selecteer
import smart

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, '..', '..', 'sites', 'wizard', 'tools'))
import maak_eisenstatus  # noqa: E402


def test_smart_norm_termijn_bewijs():
    u = smart.toets('Leverancier meldt een incident binnen 24 uur en levert een auditrapport volgens ISO 27001.')
    assert u == {'norm': True, 'termijn': True, 'bewijs': True, 'open_plekken': 0}
    assert smart.is_smart(u)


def test_smart_vaag_en_open_plekken():
    u = smart.toets(['Leverancier zorgt voor goede beveiliging.'])
    assert u == {'norm': False, 'termijn': False, 'bewijs': False, 'open_plekken': 0} and not smart.is_smart(u)
    u = smart.toets('Leverancier levert een rapport binnen [INVULLEN: aantal] dagen, minimaal 99 procent beschikbaar.')
    assert u['open_plekken'] == 1 and u['norm'] and u['bewijs'] and not smart.is_smart(u)
    assert smart.toets('Een getal in een invulplek telt niet: [INVULLEN: 10 procent]')['norm'] is False


def test_smart_verwijzing_naar_wetsartikel_is_norm():
    assert smart.toets('Dit volgt uit artikel 28 AVG.')['norm'] is True


def test_goedkeuring_dekt_alle_eisen_en_alles_is_concept():
    eisen = yaml.safe_load(open(os.path.join(HIER, 'eisen.yaml'), encoding='utf-8'))['eisen']
    g = yaml.safe_load(open(os.path.join(HIER, 'goedkeuring.yaml'), encoding='utf-8'))
    assert set(g['eisen']) == {e['id'] for e in eisen} and len(eisen) == 141
    assert all(x['status'] == 'concept' and x['goedkeurder'] is None for x in g['eisen'].values())


def test_eisen_kantoor_begint_leeg_en_selecteer_geeft_zelfde_aantal():
    assert selecteer.laad_kantoor_eisen() == []
    eisen, _ = selecteer.laad()
    assert len(eisen) == 141


def test_selecteer_neemt_kantoor_eis_mee(tmp_path):
    pad = tmp_path / 'k.yaml'
    pad.write_text(yaml.safe_dump({'versie': 2, 'eisen': [{'id': 'kantoor-001', 'titel': 'Extra', 'tekst': 'Rapport binnen 5 dagen.', 'niveaus': [2, 3]}]}))
    k = selecteer.laad_kantoor_eisen(str(pad))
    assert k[0]['tekst'] == ['Rapport binnen 5 dagen.'] and k[0]['vorm'] == 'contract' and k[0]['niveaus'] == [2, 3]
    eisen, r = selecteer.laad()
    selecteer._cache.clear()
    orig = selecteer.laad_kantoor_eisen
    selecteer.laad_kantoor_eisen = lambda: k
    try:
        gekozen, afval = selecteer.selecteer(2, 'ict-saas', {'omvang': ['saas'], 'datasoorten': ['openbaar']})
        assert 'kantoor-001' in {e['id'] for e in gekozen}
        gekozen, afval = selecteer.selecteer(0, 'ict-saas', {'omvang': ['saas'], 'datasoorten': ['openbaar']})
        assert 'kantoor-001' in {e['id'] for e in afval}
        assert selecteer.valideer()
    finally:
        selecteer.laad_kantoor_eisen = orig
        selecteer._cache.clear()


def test_eisenstatus_bouw_vorm_en_wetwacht():
    eisen = yaml.safe_load(open(os.path.join(HIER, 'eisen.yaml'), encoding='utf-8'))['eisen']
    g = yaml.safe_load(open(os.path.join(HIER, 'goedkeuring.yaml'), encoding='utf-8'))
    s = maak_eisenstatus.bouw(eisen, g, [], {'begrippen': ['VS-1']})
    assert s['versie'] == 1 and s['demo'] is False and len(s['eisen']) == 141 and s['extra'] == []
    e = s['eisen']['begrippen']
    assert set(e) == {'status', 'versie', 'goedkeurder', 'datum', 'geldig_vanaf', 'smart', 'wetwacht'} and e['wetwacht'] == ['VS-1']
    assert set(e['smart']) == {'norm', 'termijn', 'bewijs', 'open_plekken'}


def test_eisenstatus_wetwacht_per_eis_alleen_open():
    v = {'a': {'status': 'open', 'geraakte_eisen': [{'eis': 'x'}]}, 'b': {'status': 'goedgekeurd', 'geraakte_eisen': [{'eis': 'x'}]}}
    assert maak_eisenstatus.wetwacht_per_eis(v) == {'x': ['a']}


def test_ingebakken_bestand_is_actueel(tmp_path):
    uit = tmp_path / 's.js'
    maak_eisenstatus.schrijf(str(uit), wetwacht_data=str(tmp_path / 'geen'))
    echt = os.path.join(HIER, '..', '..', 'sites', 'wizard', 'js', 'eisen-status.js')
    assert uit.read_text(encoding='utf-8') == open(echt, encoding='utf-8').read()
    tekst = uit.read_text(encoding='utf-8')
    doc = json.loads(tekst[tekst.index('CS.eisenStatus = ') + 17:tekst.rindex('};') + 1])
    assert all(x['status'] == 'concept' for x in doc['eisen'].values())
