# -*- coding: utf-8 -*-
"""Parsers voor BWB-SRU, Officiële bekendmakingen-SRU en Rechtspraak (Atom + META). Geeft Signaal-dicts."""
import hashlib
import os
import urllib.parse
import urllib.request
import xml.etree.ElementTree as ET
from datetime import datetime, timezone

import yaml

HIER = os.path.dirname(os.path.abspath(__file__))
SRU_BWB = 'https://zoekservice.overheid.nl/sru/Search'
SRU_BEKEND = 'https://repository.overheid.nl/sru'
RECHTSPRAAK = 'https://data.rechtspraak.nl/uitspraken'


def laad_bewaking():
    with open(os.path.join(HIER, 'bewaking.yaml'), encoding='utf-8') as f:
        return yaml.safe_load(f)


def _lokaal(tag):
    return tag.rsplit('}', 1)[-1] if isinstance(tag, str) else ''


def _eerste(el, naam):
    for x in el.iter():
        if _lokaal(x.tag) == naam and (x.text or '').strip():
            return x.text.strip()
    return ''


def _alle(el, naam):
    return [x.text.strip() for x in el.iter() if _lokaal(x.tag) == naam and (x.text or '').strip()]


def vandaag():
    return datetime.now(timezone.utc).strftime('%Y-%m-%d')


def maak_signaal(soort, bron, kenmerk, titel, datum, url, tekst, opgehaald=None):
    inhoud = '|'.join([soort, bron, kenmerk, titel, datum, url, tekst])
    sha = hashlib.sha256(inhoud.encode('utf-8')).hexdigest()
    sid = hashlib.sha256(('|'.join([soort, bron, kenmerk, datum])).encode('utf-8')).hexdigest()[:16]
    return {'id': sid, 'soort': soort, 'bron': bron, 'kenmerk': kenmerk, 'titel': titel, 'datum': datum,
            'url': url, 'tekst': tekst, 'opgehaald': opgehaald or vandaag(), 'sha256': sha}


# ---- URL's ----
def url_bwb(bwb_id):
    q = urllib.parse.urlencode({'x-connection': 'BWB', 'query': 'dcterms.identifier==' + bwb_id,
                                'maximumRecords': 20, 'startRecord': 1}, safe='=')
    return SRU_BWB + '?' + q


def url_bekendmakingen(sinds, publicatienaam='Staatsblad'):
    query = '(c.product-area==officielepublicaties AND dt.modified>=%s AND w.publicatienaam==%s)' % (sinds, publicatienaam)
    return SRU_BEKEND + '?' + urllib.parse.urlencode({'query': query, 'maximumRecords': 50}, quote_via=urllib.parse.quote)


def url_rechtspraak(rechtsgebied, sinds, maximum=30):
    onderwerp = 'http://psi.rechtspraak.nl/rechtsgebied#' + rechtsgebied
    q = urllib.parse.urlencode({'subject': onderwerp, 'modified': sinds + 'T00:00:00', 'max': maximum,
                                'return': 'DOC'}, quote_via=urllib.parse.quote)
    return RECHTSPRAAK + '/zoeken?' + q


def url_rechtspraak_meta(ecli):
    return RECHTSPRAAK + '/content?id=%s&return=META' % ecli


# ---- parsers ----
def parse_bwb(xml_tekst, sinds='0000-00-00'):
    """BWB-SRU: één signaal per toestand die ingaat op of na `sinds`."""
    root = ET.fromstring(xml_tekst)
    signalen = []
    for rec in root.iter():
        if _lokaal(rec.tag) != 'record':
            continue
        bwb = _eerste(rec, 'identifier')
        titel = _eerste(rec, 'title')
        typ = _eerste(rec, 'type')
        start = _eerste(rec, 'geldigheidsperiode_startdatum')
        eind = _eerste(rec, 'geldigheidsperiode_einddatum')
        toestand = _eerste(rec, 'toestand')
        if not bwb or not start or start < sinds:
            continue
        soort = {'wet': 'wet', 'amvb': 'amvb'}.get(typ.lower(), 'regeling')
        tekst = 'Nieuwe toestand van %s (%s) met geldigheid vanaf %s%s.' % (
            titel, bwb, start, '' if eind.startswith('9999') or not eind else ' tot ' + eind)
        signalen.append(maak_signaal(soort, 'BWB', bwb, titel, start, toestand or 'https://wetten.overheid.nl/' + bwb, tekst))
    return signalen


def parse_bekendmakingen(xml_tekst):
    """Officiële bekendmakingen-SRU: identifier, title, type, modified, behandeldDossier, preferredUrl."""
    root = ET.fromstring(xml_tekst)
    signalen = []
    for rec in root.iter():
        if _lokaal(rec.tag) != 'record':
            continue
        ident = _eerste(rec, 'identifier')
        if not ident:
            continue
        titel = _eerste(rec, 'title')
        typ = _eerste(rec, 'type')
        gewijzigd = _eerste(rec, 'modified')[:10]
        dossiers = _alle(rec, 'behandeldDossier')
        url = _eerste(rec, 'preferredUrl') or 'https://zoek.officielebekendmakingen.nl/' + ident
        tekst = '%s: %s.' % (typ or 'Publicatie', titel)
        if dossiers:
            tekst += ' Behandeld dossier: ' + ', '.join(dossiers) + '.'
        soort = 'staatsblad' if ident.lower().startswith('stb') else 'regeling'
        signalen.append(maak_signaal(soort, 'Officiële bekendmakingen', ident, titel, gewijzigd, url, tekst))
    return signalen


def parse_rechtspraak_atom(xml_tekst, sinds='0000-00-00', rechtsgebied=''):
    """Rechtspraak Atom-feed. Eén signaal per uitspraak die op of na `sinds` is gewijzigd."""
    root = ET.fromstring(xml_tekst)
    signalen = []
    for entry in root:
        if _lokaal(entry.tag) != 'entry':
            continue
        ecli = _eerste(entry, 'id')
        titel = _eerste(entry, 'title')
        samenvatting = _eerste(entry, 'summary')
        gewijzigd = _eerste(entry, 'updated')[:10]
        url = ''
        for x in entry:
            if _lokaal(x.tag) == 'link':
                url = x.get('href', '')
        if not ecli or gewijzigd < sinds:
            continue
        s = maak_signaal('uitspraak', 'Rechtspraak', ecli, titel, gewijzigd, url, samenvatting)
        s['rechtsgebied'] = rechtsgebied
        signalen.append(s)
    return signalen


def parse_rechtspraak_meta(xml_tekst):
    """Rechtspraak META: ecli, instantie, uitspraakdatum, rechtsgebied, samenvatting (abstract), gewijzigd."""
    root = ET.fromstring(xml_tekst)
    meta = {'ecli': '', 'instantie': '', 'uitspraakdatum': '', 'rechtsgebied': '', 'samenvatting': '', 'gewijzigd': ''}
    for el in root.iter():
        n = _lokaal(el.tag)
        t = (el.text or '').strip()
        if not t:
            continue
        if n == 'identifier' and not meta['ecli']:
            meta['ecli'] = t
        elif n == 'creator' and not meta['instantie']:
            meta['instantie'] = t
        elif n == 'date' and not meta['uitspraakdatum']:
            meta['uitspraakdatum'] = t
        elif n == 'subject' and not meta['rechtsgebied']:
            meta['rechtsgebied'] = (el.get('resourceIdentifier') or t).rsplit('#', 1)[-1]
        elif n == 'abstract' and not meta['samenvatting']:
            meta['samenvatting'] = t
        elif n == 'modified' and not meta['gewijzigd']:
            meta['gewijzigd'] = t[:10]
    return meta


def verrijk_met_meta(signaal, meta):
    """Vul rechtsgebied en eventueel een langere samenvatting aan uit META."""
    s = dict(signaal)
    if meta.get('rechtsgebied'):
        s['rechtsgebied'] = meta['rechtsgebied']
    if len(meta.get('samenvatting', '')) > len(s['tekst']):
        s['tekst'] = meta['samenvatting']
    return s


# ---- ophalen ----
def haal(url, timeout=30):
    """Haal een URL op. Bij elke fout: {'status': 'niet-gedraaid', 'reden': ...}, nooit stilletjes niets."""
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'wetwacht/1 (hackathon)'})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            return {'status': 'ok', 'tekst': r.read().decode('utf-8', 'replace'), 'url': url}
    except Exception as e:  # netwerk, proxy, timeout, HTTP-fout
        return {'status': 'niet-gedraaid', 'reden': '%s: %s' % (type(e).__name__, e), 'url': url}
