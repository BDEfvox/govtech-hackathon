# -*- coding: utf-8 -*-
"""Export en de vierde casus: elke casus levert een set, de export bevat elke gekozen eis en elke afvaller-reden."""
import os, sys, yaml
HIER = os.path.dirname(os.path.abspath(__file__))
if HIER not in sys.path:
    sys.path.insert(0, HIER)
import selecteer as S
import maak_casussen as M
import exporteer as E

CASUS = yaml.safe_load(open(os.path.join(HIER, 'casussen.yaml'), encoding='utf-8'))


def test_vier_casussen_aanwezig():
    assert set(CASUS) == {'bag-purmerend', 'amsterdam-hent', 'ggd-hn', 'ggd-forensisch'}


def test_forensisch_hoger_niveau_bijzondere_gegevens_meer_eisen_dan_bag():
    g_bag, _ = S.selecteer(CASUS['bag-purmerend']['niveau'], CASUS['bag-purmerend']['tendersoort'], CASUS['bag-purmerend']['scope'])
    g_for, _ = S.selecteer(CASUS['ggd-forensisch']['niveau'], CASUS['ggd-forensisch']['tendersoort'], CASUS['ggd-forensisch']['scope'])
    assert len(g_for) > len(g_bag)
    assert {g['id'] for g in g_for} != {g['id'] for g in g_bag}


def test_markdown_bevat_elke_eis_en_elke_zichtbare_reden():
    for c in CASUS.values():
        md, n_g, n_a = M.markdown(c)
        gekozen, af = S.selecteer(c['niveau'], c['tendersoort'], c['scope'])
        assert (n_g, n_a) == (len(gekozen), len(af))
        for g in gekozen:
            assert '| %s |' % g['id'] in md
        for a in af:
            if a['groep'] != 'andere-tendersoort':
                assert '| %s |' % a['id'] in md and a['reden']


def test_docx_export(tmp_path):
    from docx import Document
    pad = str(tmp_path / 'set.docx')
    E.main(['--casus', 'ggd-forensisch', '--uit', pad])
    d = Document(pad)
    tekst = '\n'.join(c.text for t in d.tables for r in t.rows for c in r.cells)
    gekozen, _ = S.selecteer(3, ['soc-ggd', 'ict-saas'], CASUS['ggd-forensisch']['scope'])
    assert all(g['id'] in tekst for g in gekozen)


def test_export_vanaf_opdrachtregel_zonder_casus(tmp_path):
    pad = str(tmp_path / 'set.md')
    E.main(['--niveau', '2', '--tendersoort', 'ict-saas', '--omvang', 'saas', '--veldgroepen', 'naam,email', '--uit', pad])
    assert 'SEAL-2' in open(pad, encoding='utf-8').read()


def test_docx_export_byte_gelijk(tmp_path):
    """Reproduceerbaar: twee keer dezelfde export geeft byte-gelijke .docx (geen tijdstempels)."""
    import time
    a, b = str(tmp_path / 'a.docx'), str(tmp_path / 'b.docx')
    E.main(['--casus', 'bag-purmerend', '--uit', a])
    time.sleep(2.1)
    E.main(['--casus', 'bag-purmerend', '--uit', b])
    assert open(a, 'rb').read() == open(b, 'rb').read()
