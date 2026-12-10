import csv, json, os, re, subprocess, sys
HIER = os.path.dirname(os.path.abspath(__file__))
REPO = os.path.abspath(os.path.join(HIER, '..', '..', '..'))
sys.path.insert(0, HIER)


def test_alle_tenders_in_recente_tenders_en_demo_soort():
    th = json.load(open(os.path.join(HIER, 'themas.json')))
    rt = {x['bron-URL'].rsplit('/', 1)[1]: x['tendersoort-id'] for x in csv.DictReader(open(os.path.join(HIER, '..', 'recente-tenders.csv')))}
    demo = set(json.load(open(os.path.join(HIER, '..', 'demo-soorten.json'))))
    assert len(th) >= 40
    for t in th:
        assert rt[t] in demo


def test_geen_contactgegevens_in_fragmenten():
    for r in csv.DictReader(open(os.path.join(HIER, 'tenderdocumenten.csv'))):
        assert not re.search(r'\S+@\S+\.\w', r['fragment'])
        assert not re.search(r'\b06[- ]?\d{8}\b', r['fragment'])


def test_uitvoer_is_actueel(tmp_path):
    js = os.path.join(REPO, 'sites/demo/js/tenderdocumenten.js')
    voor = open(js).read()
    subprocess.run([sys.executable, os.path.join(HIER, 'maak_aanbevelingen.py')], check=True, capture_output=True)
    assert open(js).read() == voor


def test_dekking_verwijst_naar_bestaande_eisen():
    import yaml
    ids = {e['id'] for e in yaml.safe_load(open(os.path.join(REPO, 'contracten/regels/eisen.yaml')))['eisen']}
    for r in csv.DictReader(open(os.path.join(HIER, 'dekking.csv'))):
        for i in r['onze-eisen'].split():
            assert i in ids, i
