# -*- coding: utf-8 -*-
"""Schrijft de eisenbibliotheek als losse configuratie (regels/eisen.yaml). Geen logica, alleen data."""
import yaml
import vorm as V


def schrijf_eisen(pad, artikelen, bijlagen, koppeling, motivering, peildatum, disclaimer):
    def een(x, soort):
        k = koppeling[x['id']]
        m = motivering[x['id']]
        return dict(
            id=x['id'], soort=soort, hoofdstuk=x.get('hoofdstuk', 'Bijlage'), titel=x['titel'],
            niveaus=list(x['niveaus']),
            tendersoorten=list(x['alsTender']) if x.get('alsTender') else None,
            datasoorten=list(x['alsSoort']) if x.get('alsSoort') else None,
            wettelijk=dict(altijd=bool(k['wettelijk']['altijd']), voorwaarde=k['wettelijk']['voorwaarde'],
                           voorwaardetekst=k['wettelijk']['voorwaardeTekst']),
            ondergrens=k['ondergrens'], svb=list(k['svb']),
            tekst=list(x['leden']) if 'leden' in x else list(x['inhoud']),
            reden=x['reden'] if 'reden' in x else x['toelichting'],
            bron=x['bron'], status=x.get('status', 'afgeleid'),
            afvalreden_niveau=k['afvalreden_niveau'], afvalreden_tender=k['afvalreden_tender'] or None,
            motivering=dict(grondslag=m['grondslag'], feiten=m['feiten'], afweging=m['afweging'], conclusie=m['conclusie']),
            **V.vorm_velden(dict(id=x['id'], wettelijk=k['wettelijk'])))
    eisen = [een(a, 'artikel') for a in artikelen] + [een(b, 'bijlage') for b in bijlagen]
    doc = dict(peildatum=peildatum, disclaimer=disclaimer,
               opmerking='Gegenereerd door generator/maak.py uit data.py, tenders.py, markt.py, koppeling.py en motiveringen_*.py. Niet met de hand wijzigen.',
               eisen=eisen)
    with open(pad, 'w', encoding='utf-8') as f:
        yaml.safe_dump(doc, f, allow_unicode=True, sort_keys=False, width=110)
    return len(eisen)
