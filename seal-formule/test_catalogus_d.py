# -*- coding: utf-8 -*-
"""D-klasse per catalogus-item (sites/wizard/tools/maak_catalogus_d.py): vaste regel uit kd-per-soort.yaml."""
import json
import os
import sys

import pytest
import yaml

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HIER, '..', 'sites', 'wizard', 'tools'))
import maak_catalogus_d as m  # noqa: E402

D = yaml.safe_load(open(os.path.join(HIER, 'kd-per-soort.yaml'), encoding='utf-8'))['d_per_gegevenssoort']


def test_d_per_soort_en_bsn():
    assert m.d_klasse({'id': 'x', 'label': 'Straatnaam', 'soort': 'openbaar'}, D) == 1
    assert m.d_klasse({'id': 'x', 'label': 'Naam', 'soort': 'persoonsgegevens'}, D) == 2
    assert m.d_klasse({'id': 'x', 'label': 'Gezondheid', 'soort': 'bijzonder'}, D) == 3
    assert m.d_klasse({'id': 'x', 'label': 'BSN', 'soort': 'persoonsgegevens'}, D) == 3
    assert m.d_klasse({'id': 'x', 'label': 'Gerubriceerd', 'soort': 'staatsgeheim'}, D) == 4


def test_onbekende_soort_stopt():
    with pytest.raises(ValueError):
        m.d_klasse({'id': 'x', 'label': 'Iets', 'soort': 'verzonnen'}, D)


def test_ingebakken_bestand_is_actueel_en_dekt_alle_items(tmp_path):
    uit = tmp_path / 'd.js'
    doc = m.schrijf(str(uit))
    items = m.laad_items()
    assert len(doc['items']) == len(items) > 2000 and set(doc['items'].values()) <= {1, 2, 3, 4}
    assert doc['items']['a-identiteit-bsn'] == 3
    assert uit.read_text(encoding='utf-8') == open(os.path.join(HIER, '..', 'sites', 'wizard', 'js', 'catalogus-d.js'), encoding='utf-8').read()
