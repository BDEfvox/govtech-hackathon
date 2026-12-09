# -*- coding: utf-8 -*-
import itertools, os, sys, yaml
import pytest
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import selecteer as S

EISEN, REGELS = S.laad()
CASUS = yaml.safe_load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'casussen.yaml'), encoding='utf-8'))
PUR, AMS, GGD = CASUS['bag-purmerend'], CASUS['amsterdam-hent'], CASUS['ggd-hn']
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


def test_ggd_hn_zelfde_niveau_als_bag_met_afvallers_door_scope():
    assert GGD['niveau'] == PUR['niveau']
    _, af = S.selecteer(GGD['niveau'], GGD['tendersoort'], GGD['scope'])
    assert sum(1 for a in af if a['regel'] == 'R-SCOPE') > 0
    g, _ = S.selecteer(GGD['niveau'], GGD['tendersoort'], GGD['scope'])
    b, _ = S.selecteer(PUR['niveau'], PUR['tendersoort'], PUR['scope'])
    assert ids(g) != ids(b)


def test_omvang_bag_krijgt_minder_eisen_dan_hosting_126_applicaties():
    bag = dict(PUR['scope'])
    hosting = dict(AMS['scope'], omvang=PUR['scope']['omvang'])   # zelfde omvang-as, alleen schaal verschilt
    g1, a1 = S.selecteer(3, 'ict-saas', dict(bag))
    g2, a2 = S.selecteer(3, 'ict-saas', hosting)
    assert len(g1) < len(g2)
    verschil = [a for a in a1 if a['regel'] == 'R-OMVANG']
    assert verschil and all('1 applicatie' in a['reden'] and 'klein' in a['reden'] for a in verschil)
    assert not [a for a in a2 if a['regel'] == 'R-OMVANG']


def test_omvang_onbekend_laat_eisen_staan():
    g, a = S.selecteer(3, 'ict-saas', {'omvang': ['saas'], 'datasoorten': ['persoonsgegevens']})
    assert not [x for x in a if x['regel'] == 'R-OMVANG']
    assert 'percelen-datacompartiment' in ids(g)


def test_omvang_raakt_wettelijk_altijd_niet():
    altijd = {e['id'] for e in EISEN if e['wettelijk']['altijd']}
    for g in REGELS['omvang_groepen']:
        assert not (set(g['eisen']) & altijd), g['id']


def test_wettelijk_altijd_alleen_met_wettelijke_grondslag():
    wet = ('AVG', 'UAVG', 'Wet', 'wet', 'Burgerlijk', 'Algemene', 'Archiefwet', 'Awb', 'Verordening', 'Data Act', 'Gemeentewet',
           'Provinciewet', 'Invorderingswet', 'Waterschapswet', 'Sanctiewet', 'Paspoortwet', 'Stelselcatalogus')
    for e in EISEN:
        if e['wettelijk']['altijd']:
            assert e['ondergrens'] and any(w in e['ondergrens'] for w in wet), e['id']
    for i in ('versleuteling-2', 'beveiliging-0', 'beveiliging-1'):
        assert not {e['id']: e for e in EISEN}[i]['wettelijk']['altijd'], i
    d = {e['id']: e for e in EISEN}
    assert d['backup']['wettelijk']['voorwaarde'] == 'persoonsgegevens' and not d['backup']['wettelijk']['altijd']


def test_backup_vervalt_bij_scope_advies_en_openbare_gegevens():
    g, a = S.selecteer(2, None, {'omvang': ['advies'], 'datasoorten': ['persoonsgegevens']})
    assert 'backup' not in ids(g) and 'versleuteling-2' not in ids(g)


def test_bsn_is_identificatienummer_en_niet_bijzonder():
    assert REGELS['veldgroepen']['bsn'] == 'identificatienummer'
    assert S._datasoorten({'veldgroepen': ['bsn']}, REGELS) == {'identificatienummer', 'persoonsgegevens'}
    assert 'bijzonder' not in S._datasoorten({'veldgroepen': ['bsn']}, REGELS)
    js = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'combinatieregels.js'), encoding='utf-8').read()
    assert 'wettelijk identificatienummer (art. 46 UAVG)' in js


def test_elke_eis_heeft_vorm_verband_letop():
    assert len(EISEN) == 119
    for e in EISEN:
        assert e['vorm'] in ('contract', 'pve', 'gunning', 'geschiktheid'), e['id']
        assert len(e['verband']) > 20, e['id']
        assert e['letop'] in ('kan-markt-beperken', 'alleen-verwerker', 'alleen-nis2', 'geen'), e['id']


def test_markt_beperkende_geschiktheidseis_op_seal_3_4_nooit_knockout_zonder_motivering(monkeypatch):
    eis = next(e for e in EISEN if e['id'] == 'personeel' and 3 in e['niveaus'])
    zonder = dict(eis, vorm='geschiktheid', letop='kan-markt-beperken', motivering_knockout=None)
    met = dict(eis, vorm='geschiktheid', letop='kan-markt-beperken', motivering_knockout='Reden.')
    for niv in (3, 4):
        for variant, verwacht in ((zonder, 'pve'), (met, 'geschiktheid')):
            monkeypatch.setitem(S._cache, 'eisen', [variant])
            g, _ = S.selecteer(niv, None, {'omvang': ['saas']})
            assert [x['vorm'] for x in g] == [verwacht]


def test_geen_eis_in_bibliotheek_is_ongemotiveerde_knockout():
    for e in EISEN:
        if e['vorm'] == 'geschiktheid' and e['letop'] == 'kan-markt-beperken' and max(e['niveaus']) >= 3:
            assert e.get('motivering_knockout'), e['id']
