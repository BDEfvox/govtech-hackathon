import csv
import json
import os
import re

HIER = os.path.dirname(os.path.abspath(__file__))
RIJEN = list(csv.DictReader(open(os.path.join(HIER, 'recente-tenders.csv'), encoding='utf-8')))
SOORTEN = set(json.load(open(os.path.join(HIER, 'demo-soorten.json'), encoding='utf-8')))


def test_nieuwste_eerst_en_aantal_gemeten():
    assert len(RIJEN) > 1000
    datums = [r['datum'] for r in RIJEN]
    assert datums == sorted(datums, reverse=True)


def test_alleen_soorten_van_de_demo():
    assert {r['tendersoort-id'] for r in RIJEN} <= SOORTEN


def test_elke_tender_heeft_tenderned_link():
    assert all(r['bron-URL'].startswith('https://www.tenderned.nl/') for r in RIJEN)


def test_geen_contactgegevens():
    mail = re.compile(r'[\w.+-]+@[\w-]+\.[\w.]+')
    assert not any(mail.search(v) for r in RIJEN for v in r.values())
