"""De controles van kern/bouw_bundel.py, met een kleine proefinvoer (matrix en tekstbestanden zijn de echte).

    python3 -m pytest kern/test/test_bundel.py
"""
import copy
import sys
from pathlib import Path

import pytest

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import bouw_bundel as bb  # noqa: E402

ECHT, BESTANDEN = bb.lees_bronnen()


def proef():
    """Eén tendersoort, één eis, één familie en één casus."""
    soort = {'stap0': 'kern', 'formeel': False, 'b': 3, 'vervangtijd_band': 3, 'd': 2, 'atlas': 'B', 'verzwaring': False,
             'onderbouwing': 'proef'}
    selectie = copy.deepcopy(ECHT['selectie'])
    selectie['scope_groepen'], selectie['omvang_groepen'] = [], []
    return {
        'matrix': copy.deepcopy(ECHT['matrix']),
        'kd': {'label': 'proef', 'd_per_gegevenssoort': copy.deepcopy(ECHT['kd']['d_per_gegevenssoort']),
               'soorten': {'proef': soort}},
        'families': {'families': {'fam': {'stap0': 'kern', 'b_scores': {'B3': 3, 'B4': 3, 'B7': 3}, 'vervangtijd_band': 3,
                                          'atlas_profiel': 'C', 'v_ja': ['V5']}}},
        'eisen': {'peildatum': '2026-01-02', 'eisen': [{
            'id': 'e1', 'bron': 'wet', 'svb': ['X-1'], 'tekst': ['Binnen [INVULLEN: aantal] uur.'], 'tendersoorten': None,
            'wettelijk': {'altijd': False, 'voorwaarde': None}, 'afvalreden_niveau': 'te licht', 'afvalreden_tender': ''}]},
        'selectie': selectie,
        'casussen': {'c1': {'titel': 'Proefcasus', 'tendersoort': 'proef', 'scope_uitleg': 'uitleg',
                            'scope': {'omvang': ['saas'], 'veldgroepen': ['bsn'], 'datasoorten': []}}},
        'tendersoorten': {'tendersoorten': [{'id': 'proef', 'label': 'Proefsysteem', 'groep': 'ICT', 'datasoorten': ['Archief']}]},
        'gegevenssoorten': copy.deepcopy(ECHT['gegevenssoorten']),
        'herkenning': copy.deepcopy(ECHT['herkenning']),
        'teksten': copy.deepcopy(ECHT['teksten']),
        'correcties': [c for c in copy.deepcopy(ECHT['correcties']) if c['pad'].startswith('matrix.')],
        'koppelingen': {'families': {'fam': ['proef']}, 'bekende_verschillen': [],
                        'voorbeelden': {'c1': {'naam': 'n', 'organisatie': 'o', 'organisatieSoort': 'gemeente'}}},
        'sjabloon': {'overeenkomst': copy.deepcopy(ECHT['sjabloon']['overeenkomst'])},
    }


def faalt(bron, stuk):
    with pytest.raises(bb.BouwFout) as e:
        bb.stel_samen(bron, [])
    assert stuk in str(e.value), str(e.value)


def correctie(**kw):
    return {'pad': 'soorten.proef.d', 'was': 2, 'wordt': 3, 'reden': 'proef', 'bevinding': 'proef', **kw}


def test_proefinvoer_bouwt_zonder_svb_en_atlas():
    b = bb.stel_samen(proef(), [])
    assert b['versie'].startswith('2026-01-02.')
    assert 'svb' not in b['eisen'][0] and 'atlas' not in b['soorten']['proef'] and 'atlas_vloer' not in b['matrix']
    assert 'plekken' not in b['eisen'][0]   # de kern herkent de open plekken zelf (eisen.js, meetregels.js)
    invoer = b['voorbeelden'][0]['invoer']
    assert invoer['extraTendersoorten'] == []
    assert invoer['gegevens']['identificatienummer'] == invoer['gegevens']['persoonsgegevens'] == 'ja'
    assert invoer['gegevens']['bijzonder'] == 'nee'
    assert invoer['scope'] == {'leveringsmodel': ['saas'], 'applicaties': None, 'toegangLeverancier': 'weet-ik-niet',
                               'toegangOnderbouwing': ''}


def test_zelfde_invoer_zelfde_uitvoer_en_de_bron_blijft_ongewijzigd():
    bron = proef()
    voor = copy.deepcopy(bron)
    assert bb.als_bestanden(bb.stel_samen(bron, [])) == bb.als_bestanden(bb.stel_samen(bron, []))
    assert bron == voor


def test_correctie_wordt_toegepast_en_zichtbaar():
    bron = proef()
    bron['correcties'].append(correctie())
    bron['families']['families']['fam']['v_ja'] = ['V4', 'V5']
    b = bb.stel_samen(bron, [])
    assert b['soorten']['proef']['d'] == 3 and correctie() in b['correcties']


@pytest.mark.parametrize('c', [correctie(was=1), correctie(pad='soorten.proef.nieuw', was=2),
                               correctie(was=None), correctie(pad='soorten.weg.d'), correctie(was=2.0)])
def test_correctie_die_niet_op_de_bron_past(c):
    bron = proef()
    bron['correcties'].append(c)
    faalt(bron, c['pad'])


def test_familie_met_een_andere_eis_dan_haar_soort():
    bron = proef()
    bron['families']['families']['fam']['v_ja'] = ['V3']
    faalt(bron, 'familie fam geeft eis 4, tendersoort proef geeft eis 2')
    bron['koppelingen']['bekende_verschillen'] = [{'familie': 'fam', 'soort': 'proef', 'eis_familie': 4, 'eis_soort': 2}]
    bb.stel_samen(bron, [])
    bron['families']['families']['fam']['v_ja'] = ['V5']          # het verschil is verdwenen: de uitzondering moet weg
    faalt(bron, 'klopt niet meer')


def test_familie_zonder_koppeling():
    bron = proef()
    bron['koppelingen']['families'] = {}
    faalt(bron, 'familie fam staat niet in koppelingen.yaml')


@pytest.mark.parametrize('veld, waarde, stuk', [
    ('bron', '  ', 'geen bron'),
    ('afvalreden_niveau', '', 'afvalreden voor het niveau is leeg'),
    ('tendersoorten', ['proef'], 'afvalreden voor de tendersoort is leeg'),
])
def test_eis_zonder_bron_of_afvalreden(veld, waarde, stuk):
    bron = proef()
    bron['eisen']['eisen'][0][veld] = waarde
    faalt(bron, stuk)


def test_lege_afvalreden_in_een_selectiegroep():
    bron = proef()
    bron['selectie']['omvang_groepen'] = [{'id': 'O-X', 'minimaal': 'groot', 'reden': '', 'eisen': ['e1']}]
    faalt(bron, 'groep O-X: de afvalreden is leeg')


def test_wettelijke_voorwaarde_zonder_vraag():
    bron = proef()
    bron['eisen']['eisen'][0]['wettelijk']['voorwaarde'] = 'iets-nieuws'
    faalt(bron, 'iets-nieuws')


def test_tendersoort_zonder_naam():
    bron = proef()
    bron['tendersoorten']['tendersoorten'] = []
    faalt(bron, 'tendersoort proef heeft geen naam')


def test_wettelijk_minimum_zonder_vindplaats():
    bron = proef()
    bron['kd']['soorten']['proef']['wettelijk_minimum'] = 3
    faalt(bron, 'wettelijk minimum zonder vindplaats')


def test_wettelijk_minimum_leeg_of_in_de_vorm_van_matrix_v2():
    bron = proef()
    bron['kd']['soorten']['proef']['wettelijk_minimum'] = None
    assert 'wettelijk_minimum' not in bb.stel_samen(bron, [])['soorten']['proef']
    bron['kd']['soorten']['proef']['wettelijk_minimum'] = {'niveau': None, 'vindplaats': None}
    assert 'wettelijk_minimum' not in bb.stel_samen(bron, [])['soorten']['proef']
    bron['kd']['soorten']['proef']['wettelijk_minimum'] = {'niveau': 3, 'vindplaats': ''}
    faalt(bron, 'wettelijk minimum zonder vindplaats')
    met = {'proef': {**bron['kd']['soorten']['proef'], 'wettelijk_minimum': {'niveau': 3, 'vindplaats': 'Proefwet art. 1'}}}
    soort = bb.maak_soorten(met, bron['tendersoorten']['tendersoorten'])['proef']
    assert (soort['wettelijk_minimum'], soort['wettelijk_bron']) == (3, 'Proefwet art. 1')


def test_d_regel_zonder_gegevenssoort():
    bron = proef()
    bron['gegevenssoorten']['soorten'] = [g for g in bron['gegevenssoorten']['soorten'] if g['id'] != 'beveiligingsinformatie']
    faalt(bron, 'D-regel D-V4 is via geen enkele gegevenssoort te bereiken')


def test_gegevenssoort_met_een_andere_d_dan_haar_regel():
    bron = proef()
    bron['kd']['d_per_gegevenssoort']['bijzonder'] = 2
    faalt(bron, 'gegevenssoort bijzonder: D2')


def test_de_gecommitte_bundel_is_bij():
    for naam, tekst in bb.als_bestanden(bb.stel_samen(ECHT, BESTANDEN)).items():
        assert (bb.UIT / naam).read_text(encoding='utf-8') == tekst, naam


def test_bron_wordt_gesplitst_in_openbaar_en_intern():
    splits = bb.splits_bron
    assert splits('AVG art. 28 lid 3; ESB eis 52; redteam 9 dec 2026 (contracten-A, contracten-B) (contracten-A M28)') == (
        'AVG art. 28 lid 3; Aanbestedingsleidraad ESB (Hilversum), eis 52', 'redteam 9 dec 2026 (contracten-A, contracten-B) (contracten-A M28)')
    assert splits('Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd') == (
        '', 'Eigen afleiding uit het redteam-onderzoek van 9 december 2026; geen wetsartikel gecontroleerd')
    assert splits('redteam 9 dec 2026 (a, b); contracten-A M1; eisen.md N-3; AVG art. 48 (Buitenlands Bevel)') == (
        'AVG art. 48 (Buitenlands Bevel)', 'redteam 9 dec 2026 (a, b); contracten-A M1; eisen.md N-3')
    assert splits('Wet open overheid art. 2.1, 3.1 en 5.1') == ('Wet open overheid art. 2.1, 3.1 en 5.1', '')
