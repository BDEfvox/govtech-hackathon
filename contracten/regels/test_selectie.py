# -*- coding: utf-8 -*-
import itertools, os, sys, yaml
import pytest
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import selecteer as S

EISEN, REGELS = S.laad()
CASUS = yaml.safe_load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'casussen.yaml'), encoding='utf-8'))
PUR, AMS = CASUS['bag-purmerend'], CASUS['amsterdam-hent']
TENDERS = sorted({t for e in EISEN for t in (e['tendersoorten'] or [])})
SCOPES = [{'omvang': [s]} for s in REGELS['scopes']] + [{'omvang': ['hosting', 'beheer'], 'datasoorten': ['bijzonder']}]


def ids(lijst): return {x['id'] for x in lijst}


@pytest.mark.parametrize('niveau', [2, 3])
def test_zelfde_seal_andere_scope_andere_eisenset(niveau):
    a, _ = S.selecteer(niveau, PUR['tendersoort'], PUR['scope'])
    b, _ = S.selecteer(niveau, AMS['tendersoort'], AMS['scope'])
    assert ids(a) != ids(b)
    assert ids(a) - ids(b) and ids(b) - ids(a)


def test_zelfde_seal_en_tendersoort_maar_scope_verschilt():
    saas, _ = S.selecteer(2, 'ict-saas', {'omvang': ['saas']})
    advies, af = S.selecteer(2, 'ict-saas', {'omvang': ['advies']})
    assert ids(saas) > ids(advies)
    assert any(a['regel'] == 'R-SCOPE' for a in af)


def test_gekozen_en_afvallers_zijn_partitie():
    for niv, t, sc in itertools.product(range(5), ['ict-saas', ['ict-datacenter', 'ict-beheer'], None], SCOPES):
        g, a = S.selecteer(niv, t, sc)
        assert ids(g) | ids(a) == {e['id'] for e in EISEN}
        assert not (ids(g) & ids(a))


def test_elke_afvaller_heeft_reden_en_regel():
    for niv, t, sc in itertools.product(range(5), [None, 'ict-saas', 'ws-scada'], SCOPES):
        _, af = S.selecteer(niv, t, sc)
        for a in af:
            assert a['reden'] and len(a['reden']) > 15, (niv, t, a['id'])
            assert a['regel'] in {r['id'] for r in REGELS['regels']}


def test_wettelijk_altijd_valt_nooit_af_op_scope_datasoort_of_voorwaarde():
    altijd = {e['id'] for e in EISEN if e['wettelijk']['altijd']}
    assert altijd
    for niv, t, sc in itertools.product(range(5), TENDERS + [None], SCOPES):
        _, af = S.selecteer(niv, t, dict(sc, voorwaarden={c: False for c in ('nis2', 'verwerker', 'persoonsgegevens', 'hoog-risico-ai')}))
        for a in af:
            if a['id'] in altijd:
                assert a['regel'] in ('R-NIVEAU', 'R-TENDER'), (niv, t, sc, a)


def test_wettelijk_altijd_blijft_staan_bij_scope_advies():
    altijd = {e['id'] for e in EISEN if e['wettelijk']['altijd'] and not e['tendersoorten'] and 2 in e['niveaus']}
    g, _ = S.selecteer(2, None, {'omvang': ['advies'], 'datasoorten': ['openbaar']})
    assert altijd <= ids(g)


def test_voorwaarde_nee_laat_eis_vervallen_open_blijft_staan():
    g, _ = S.selecteer(3, 'ict-saas', {'omvang': ['saas'], 'datasoorten': ['bijzonder']})
    open_ = {x['id'] for x in g if x['open_vraag']}
    assert 'ict-beschikbaarheid' in open_
    g2, a2 = S.selecteer(3, 'ict-saas', {'omvang': ['saas'], 'datasoorten': ['bijzonder'], 'voorwaarden': {'nis2': False}})
    assert any(a['regel'] == 'R-VOORWAARDE' for a in a2)


def test_selectie_valideert_tegen_eisen():
    assert S.valideer()


def test_zonder_taalmodel_deterministisch():
    assert S.selecteer(3, 'ict-saas', PUR['scope']) == S.selecteer(3, 'ict-saas', PUR['scope'])
