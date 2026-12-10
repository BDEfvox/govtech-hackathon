# -*- coding: utf-8 -*-
import copy, os, sys
import pytest
HIER = os.path.dirname(os.path.abspath(__file__))
if HIER not in sys.path:
    sys.path.insert(0, HIER)
import koppel as K

BASIS = {'naam': 'p', 'volwassenheid': {'strategie': {'score': 5, 'maximum': 5}, 'technologie': {'score': 5, 'maximum': 5},
                                        'leveranciers': {'score': 5, 'maximum': 5}},
         'systemen': [{'casus': 'bag-purmerend', 'rol': 'onmisbaar'}]}


def proces(**scores):
    p = copy.deepcopy(BASIS)
    for d, s in scores.items():
        p['volwassenheid'][d]['score'] = s
    return p


def test_domeinen_verwijzen_naar_bestaande_eisen():
    ids = {e['id'] for e in K.S.laad()[0]}
    for d in K.MODEL['domeinen']:
        assert set(d['eisen']) <= ids, set(d['eisen']) - ids
    assert {d['id'] for d in K.MODEL['domeinen']} == {'strategie', 'technologie', 'leveranciers'}


def test_klasse_en_grenzen():
    assert K.klasse(0, 5)[0] == 'laag'
    assert K.klasse(2, 5)[0] == 'midden'
    assert K.klasse(4, 5)[0] == 'hoog'
    with pytest.raises(ValueError):
        K.klasse(6, 5)


def test_volwassen_proces_geeft_geen_aandachtspunten():
    r = K.koppel(proces())
    assert not any(d['gat'] for d in r['domeinen'])
    assert all(not s['aandachtspunten'] for s in r['systemen'])


def test_selectie_en_niveau_blijven_ongewijzigd():
    r = K.koppel(proces(technologie=0, leveranciers=0, strategie=0))
    c = K.CASUS['bag-purmerend']
    gekozen, af = K.S.selecteer(c['niveau'], c['tendersoort'], c['scope'])
    s = r['systemen'][0]
    assert (s['seal'], s['aantal_eisen'], s['aantal_afvallers']) == (c['niveau'], len(gekozen), len(af))


def test_proces_leunt_op_hoogste_onmisbare_systeem():
    p = proces()
    p['systemen'] = [{'casus': 'bag-purmerend', 'rol': 'onmisbaar'}, {'casus': 'amsterdam-hent', 'rol': 'ondersteunend'}]
    assert K.koppel(p)['proces_seal'] == 2
    p['systemen'][1]['rol'] = 'onmisbaar'
    assert K.koppel(p)['proces_seal'] == 3


def test_gat_geeft_herleidbare_punten_zonder_niveau_of_tenderafvallers():
    r = K.koppel(proces(technologie=0))
    assert [d['id'] for d in r['domeinen'] if d['gat']] == ['technologie']
    p = r['systemen'][0]['aandachtspunten'][0]
    assert p['domein'] == 'technologie' and p['actief_beheren']
    assert all(e['regel'] not in ('R-NIVEAU', 'R-TENDER') and e['reden'] for e in p['overweeg_met_onderbouwing'])


def test_voorbeelden_draaien():
    import yaml, os
    for p in yaml.safe_load(open(os.path.join(K.HIER, 'voorbeeld-processen.yaml'), encoding='utf-8')).values():
        assert '# Proces en systemen' in K.markdown(K.koppel(p))
