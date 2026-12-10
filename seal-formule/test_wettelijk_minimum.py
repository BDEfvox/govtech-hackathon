# -*- coding: utf-8 -*-
"""kd-per-soort.yaml: elk wettelijk_minimum heeft een vindplaats, en niets is verzonnen (leeg tot een jurist het invult)."""
import os

import yaml

HIER = os.path.dirname(os.path.abspath(__file__))
SOORTEN = yaml.safe_load(open(os.path.join(HIER, 'kd-per-soort.yaml'), encoding='utf-8'))['soorten']


def test_elke_soort_heeft_het_veld():
    assert len(SOORTEN) == 107 and all('wettelijk_minimum' in s for s in SOORTEN.values())


def test_niveau_vraagt_vindplaats():
    for naam, s in SOORTEN.items():
        m = s['wettelijk_minimum']
        if m is None:
            continue
        assert isinstance(m.get('niveau'), int) and 0 <= m['niveau'] <= 4, naam
        assert (m.get('vindplaats') or '').strip(), 'wettelijk minimum zonder vindplaats bij %s' % naam

