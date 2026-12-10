# -*- coding: utf-8 -*-
"""SMART-toets op de tekst van een eis. Vaste regels (regex), geen taalmodel.
Dezelfde regels staan in sites/wizard/js/smart.js; wijzig ze op beide plekken tegelijk.

    toets(tekst_of_lijst) -> {'norm': bool, 'termijn': bool, 'bewijs': bool, 'open_plekken': int}
    is_smart(uitslag)     -> norm en bewijs waar, en geen open plekken
"""
import re

_INVULLEN = re.compile(r'\[INVULLEN:[^\]]*\]')

_EENHEID = (r'(?:%|procent|uur|uren|minuten|minuut|seconden|dagen|dag|werkdagen|weken|week|maanden|maand|kwartalen|kwartaal|jaar|jaren|'
            r'euro|€|km|kilometer|MB|GB|TB|bits?|dB|MHz|GHz|keer|maal|personen|medewerkers|procent)')
# Meetbare norm: getal met eenheid, of verwijzing naar een norm of wetsartikel.
_NORM = [
    re.compile(r'\b\d+(?:[.,]\d+)?\s*' + _EENHEID + r'(?![A-Za-z])', re.I),
    re.compile(r'\b(?:ISO|IEC|NEN|EN|NTA|ETSI|BIO|NIST|SOC\s*2|ENISA|ENS|FIPS|RFC|TLS)[\s/-]*\d*', re.I),
    re.compile(r'\b(?:BIO|NIS2|AVG|UAVG|Woo|Archiefwet|Aanbestedingswet|Aw|DORA|AI-verordening|Data Act)\b'),
    re.compile(r'\b[Aa]rt(?:ikel|ikelen|\.)\s*\d'),
    re.compile(r'\bBBN\s?[123]\b|\bSEAL[- ]?\d\b', re.I),
]
_TERMIJN = re.compile(
    r'\b(?:binnen|uiterlijk|termijn|termijnen|looptijd|jaarlijks|maandelijks|wekelijks|dagelijks|per\s+(?:jaar|kwartaal|maand|week|dag|uur)|'
    r'na\s+(?:afloop|beëindiging|ontvangst|melding|afloop)|bij\s+(?:beëindiging|einde|ingang|afloop|aanvang)|voor\s+(?:de\s+)?(?:ingangsdatum|aanvang)|'
    r'onverwijld|direct|zo\s+spoedig|ingangsdatum|einddatum|\d+\s*(?:uur|uren|dagen|werkdagen|weken|maanden|jaar|jaren|minuten))\b', re.I)
_BEWIJS = re.compile(
    r'\b(?:verklaring|verklaart|certificaat|certificering|gecertificeerd|rapport|rapportage|audit|auditrapport|overzicht|logboek|logbestand|'
    r'logging|test|testrapport|bewijs|bewijsstuk|attest|assurance|ISAE|SOC\s*2|pentest)\b', re.I)


def _tekst(t):
    if isinstance(t, (list, tuple)):
        return '\n'.join(str(x) for x in t)
    return str(t or '')


def toets(tekst):
    t = _tekst(tekst)
    schoon = _INVULLEN.sub(' ', t)
    return {
        'norm': any(p.search(schoon) for p in _NORM),
        'termijn': bool(_TERMIJN.search(schoon)),
        'bewijs': bool(_BEWIJS.search(schoon)),
        'open_plekken': len(_INVULLEN.findall(t)),
    }


def is_smart(uitslag):
    return bool(uitslag['norm'] and uitslag['bewijs'] and uitslag['open_plekken'] == 0)
