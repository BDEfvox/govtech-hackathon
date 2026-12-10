# -*- coding: utf-8 -*-
"""Consistentietoetsen voor de brondata en de generator (vervangt de losse asserts bij import)."""
import json
import os
import sys

HIER = os.path.dirname(os.path.abspath(__file__))
if HIER not in sys.path:
    sys.path.insert(0, HIER)
import maak as M  # noqa: E402


BRONNEN = M.laad_bronnen()


def test_elke_eis_heeft_uniek_id_en_verplichte_velden():
    ids = [x['id'] for x in BRONNEN['alle']]
    assert len(ids) == len(set(ids))
    assert len(BRONNEN['alle']) == 141
    for a in BRONNEN['artikelen']:
        assert a['reden'] and a['bron'] and a['status'], a['id']
        assert a['id'] in BRONNEN['motivering'], a['id']
        assert a['id'] in BRONNEN['koppeling'], a['id']
    for b in BRONNEN['bijlagen']:
        assert b['toelichting'] and b['bron'], b['id']
        assert b['id'] in BRONNEN['motivering'], b['id']
        assert b['id'] in BRONNEN['koppeling'], b['id']


def test_geen_em_dash_in_artikelen():
    for a in BRONNEN['artikelen']:
        assert '—' not in json.dumps(a, ensure_ascii=False), a['id']


def test_svb_maatregelen_compleet_en_geldig():
    svb = BRONNEN['svb']
    assert len(svb) == 113
    alle_ids = {x['id'] for x in BRONNEN['alle']}
    eis_van = BRONNEN['eis_van']
    svb_reden = BRONNEN['svb_reden']
    svb_bestemming = BRONNEN['svb_bestemming']

    assert set(svb_reden) == set(svb_bestemming)
    for m in svb:
        mid = m['id']
        assert (mid in eis_van) != (mid in svb_reden), 'SVB-maatregel %s: eis of reden, niet beide/geen' % mid
        for eis_id in eis_van.get(mid, []):
            assert eis_id in alle_ids, 'verwijzing naar onbekend id %s' % eis_id

    for niveau, verwacht_totaal in ((2, 28), (3, 72), (4, 113)):
        per = {}
        for m in svb:
            if niveau in M.svb_niveaus(m):
                assert m['bestemming'] in M.BESTEMMINGEN and m['geldtVoor'], 'geen bestemming: ' + m['id']
                per[m['bestemming']] = per.get(m['bestemming'], 0) + 1
        assert sum(per.values()) == verwacht_totaal, (niveau, per)


def test_tendersoorten_verwijzen_naar_bestaande_artikelen():
    soorten = BRONNEN['tendersoorten']
    assert len(soorten) == 107
    assert len({t['id'] for t in soorten}) == len(soorten)
    alle_artikelen = {a['id'] for a in BRONNEN['artikelen']}
    for t in soorten:
        assert set(t['extra']) <= alle_artikelen, t['id']


def test_elke_eis_heeft_vorm_verband_en_letop():
    for x in BRONNEN['alle']:
        k = BRONNEN['koppeling'][x['id']]
        velden = BRONNEN['vorm_velden'](dict(id=x['id'], wettelijk=k['wettelijk']))
        assert velden['vorm'] in ('contract', 'pve', 'gunning', 'geschiktheid'), x['id']
        assert velden['verband'], x['id']
        assert velden['letop'] in ('kan-markt-beperken', 'alleen-verwerker', 'alleen-nis2', 'geen'), x['id']


def test_genereren_naar_tijdelijke_map_vanuit_willekeurige_werkmap(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    uit = tmp_path / 'uitvoer'
    paden = M.uitvoerpaden(str(uit))
    M.maak_docx(BRONNEN, 2, os.path.join(paden['algemeen'], 'sjabloon-seal2.docx'), dh=False)
    M.maak_docx(BRONNEN, 2, os.path.join(paden['den_haag'], 'den-haag-sjabloon-seal2.docx'), dh=True)
    M.maak_docx(BRONNEN, 2, os.path.join(paden['per_tendersoort'], 'ict-saas-seal2.docx'), dh=False, tender='ict-saas')
    M.maak_xlsx(BRONNEN, paden['xlsx'])
    M.maak_sjabloon_teksten_js(BRONNEN, paden['sjabloon_teksten'])
    M.maak_tendersoorten_js(BRONNEN, paden['tendersoorten'])

    assert os.path.isfile(os.path.join(paden['algemeen'], 'sjabloon-seal2.docx'))
    assert os.path.isfile(os.path.join(paden['den_haag'], 'den-haag-sjabloon-seal2.docx'))
    assert os.path.isfile(os.path.join(paden['per_tendersoort'], 'ict-saas-seal2.docx'))
    assert os.path.isfile(paden['xlsx'])
    assert os.path.isfile(paden['sjabloon_teksten'])
    assert os.path.isfile(paden['tendersoorten'])
