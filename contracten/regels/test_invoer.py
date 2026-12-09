# -*- coding: utf-8 -*-
import os, sys, yaml
HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import maak_invoer as M, selecteer as S

DATA = yaml.safe_load(open(os.path.join(HIER, 'invoer-per-tendersoort.yaml'), encoding='utf-8'))['tendersoorten']
SOORTEN = M.lees_soorten()
REGELS = S.laad()[1]
EISEN_TENDERS = {t for e in S.laad()[0] for t in (e['tendersoorten'] or [])}
GELDIG = ('scope.omvang', 'scope.datasoorten', 'scope.veldgroepen', 'scope.schaal.applicaties', 'scope.opmerking')

def test_elke_tendersoort_staat_erin():
    assert len(SOORTEN) == 107
    assert [d['id'] for d in DATA] == [s['id'] for s in SOORTEN]
    assert EISEN_TENDERS <= {d['id'] for d in DATA}

def test_drie_tot_acht_vragen_en_bronnen():
    for d in DATA:
        assert 3 <= len(d['vragen']) <= 8, d['id']
        assert d['bronnen'], d['id']
        assert len({q['id'] for q in d['vragen']}) == len(d['vragen']), d['id']

def test_lichte_route_klopt_met_seal_en_is_kort():
    seal = {s['id']: s['seal'] for s in SOORTEN}
    for d in DATA:
        assert d['lichte_route'] == (seal[d['id']] <= 1), d['id']
        if d['lichte_route']: assert len(d['vragen']) <= 5, d['id']

def test_vragen_voeden_bestaande_selectievelden():
    for d in DATA:
        for q in d['vragen']:
            f = q['voedt']
            if f is None: continue
            assert f in GELDIG or (f.startswith('scope.voorwaarden.') and f.split('.')[2] in
                ('nis2', 'hoog-risico-ai', 'aanbesteder', 'digitale-dienst', 'geen-artikel', 'verdrag', 'wbni-cbw')), (d['id'], f)
            w = q.get('waarde')
            if f == 'scope.veldgroepen': assert w in REGELS['veldgroepen'], (d['id'], w)
            if f == 'scope.datasoorten': assert w in REGELS['datasoorten'], (d['id'], w)
            if f == 'scope.omvang' and w: assert w in REGELS['scopes'], (d['id'], w)
            for o in q.get('opties', []): assert o in REGELS['scopes']
