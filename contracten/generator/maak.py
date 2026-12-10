# -*- coding: utf-8 -*-
"""Genereert contractsjablonen (.docx), bronnenoverzicht (.xlsx) en browserdata (.js)
uit regels/eisen.yaml en de YAML-bronnen onder generator/bron/.

Gebruik:
    python3 contracten/generator/maak.py              # schrijft naar de vaste plekken in de repo
    python3 contracten/generator/maak.py --uit <map>  # schrijft alle uitvoer (incl. kopie eisen.yaml) onder <map>
"""
import argparse
import json
import os
import sys
from concurrent.futures import ProcessPoolExecutor

import yaml
from docx import Document
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Cm, Pt, RGBColor
from openpyxl import Workbook
from openpyxl.styles import Alignment, Font, PatternFill

HIER = os.path.dirname(os.path.abspath(__file__))
BRON_MAP = os.path.join(HIER, 'bron')
REGELS_MAP = os.path.abspath(os.path.join(HIER, '..', 'regels'))
REPO = os.path.abspath(os.path.join(HIER, '..', '..'))
ORGANISATIES_YAML = os.path.join(REPO, 'database', 'organisaties.yaml')
BESTEMMINGEN = ('contract', 'pve', 'gunning', 'geschiktheid', 'eigen-organisatie', 'nvt-scope')
VORMEN = ('contract', 'pve', 'gunning', 'geschiktheid')
LETOP = ('kan-markt-beperken', 'alleen-verwerker', 'alleen-nis2', 'geen')
ROOD = RGBColor(0xB0, 0x00, 0x20)
GRIJS = RGBColor(0x55, 0x55, 0x55)
# De C-lezer van libyaml geeft hetzelfde resultaat als safe_load en is ongeveer tien keer zo snel.
YAML_LEZER = getattr(yaml, 'CSafeLoader', yaml.SafeLoader)


def _lees_yaml(pad):
    with open(pad, encoding='utf-8') as f:
        return yaml.load(f, Loader=YAML_LEZER)


def svb_niveaus(maatregel):
    return sorted(int(niv.split('-')[1]) for niv in maatregel['levels'])


def seal_labels(niveaus):
    return ['seal%d' % n for n in niveaus]


def bepaal_bestemming(maatregel, artikelen_op_id, eis_van, svb_zonder_eis):
    """Bepaal (bestemming, geldtVoor) voor een SVB-maatregel."""
    mid = maatregel['id']
    if mid in eis_van:
        tenders = [artikelen_op_id[i] for i in eis_van[mid] if i in artikelen_op_id]
        if tenders and all(a.get('tendersoorten') for a in tenders) and len(tenders) == len(eis_van[mid]):
            return 'contract', sorted({t for a in tenders for t in a['tendersoorten']})
        return 'contract', ['alle']
    info = svb_zonder_eis[mid]
    return info['bestemming'], list(info['geldt_voor'])


def laad_bronnen():
    """Laad eisen.yaml en de YAML-bestanden uit generator/bron/ en leid koppelingen af."""
    eisen_doc = _lees_yaml(os.path.join(REGELS_MAP, 'eisen.yaml'))
    alle = eisen_doc['eisen']
    artikelen = [e for e in alle if e['soort'] == 'artikel']
    bijlagen = [e for e in alle if e['soort'] == 'bijlage']

    sjabloon = _lees_yaml(os.path.join(BRON_MAP, 'sjabloon.yaml'))
    svb_koppeling = _lees_yaml(os.path.join(BRON_MAP, 'svb-koppeling.yaml'))['zonder_eis']
    svb_pad = os.environ.get('SVB_YAML', os.path.join(BRON_MAP, 'svb-maatregelen.yaml'))
    svb = [dict(m) for m in _lees_yaml(svb_pad)['requirements']]

    tendersoorten = [dict(t, extra=[]) for t in _lees_yaml(os.path.join(BRON_MAP, 'tendersoorten.yaml'))['tendersoorten']]
    soorten_op_id = {t['id']: t for t in tendersoorten}
    for a in artikelen:
        for tid in (a.get('tendersoorten') or []):
            soorten_op_id[tid]['extra'].append(a['id'])

    eis_van = {}
    for eis in alle:
        for mid in eis['svb']:
            eis_van.setdefault(mid, []).append(eis['id'])

    artikelen_op_id = {a['id']: a for a in artikelen}
    for m in svb:
        m['bestemming'], m['geldtVoor'] = bepaal_bestemming(m, artikelen_op_id, eis_van, svb_koppeling)

    return dict(
        eisen_doc=eisen_doc,
        artikelen=artikelen,
        bijlagen=bijlagen,
        alle=alle,
        svb=svb,
        eis_van=eis_van,
        svb_zonder_eis=svb_koppeling,
        tendersoorten=tendersoorten,
        bronnen=sjabloon['bronnen'],
        opbouw=sjabloon['opbouw'],
        namen={int(k): v for k, v in sjabloon['namen'].items()},
        duiding={int(k): v for k, v in sjabloon['duiding'].items()},
        overeenkomst=sjabloon['overeenkomst'],
        denhaag=sjabloon['denhaag'],
        disclaimer=eisen_doc['disclaimer'],
        peildatum=eisen_doc['peildatum'],
    )


def svb_status(maatregel, ids, niveau, eis_van, svb_zonder_eis):
    """Geeft (soort, tekst) voor een SVB-maatregel in een sjabloon op dit niveau."""
    niveaus = svb_niveaus(maatregel)
    if niveau not in niveaus:
        return ('buiten', 'Buiten dit niveau: de maatregel geldt vanaf SEAL-%d.' % min(niveaus))
    mid = maatregel['id']
    if mid in svb_zonder_eis:
        return ('geen', svb_zonder_eis[mid]['reden'])
    gedekt = [i for i in eis_van[mid] if i in ids]
    if gedekt:
        return ('gedekt', 'Gedekt door: ' + ', '.join(gedekt))
    return ('afval', 'Onze eis (%s) staat niet in dit sjabloon: valt af op niveau of tendersoort.' % ', '.join(eis_van[mid]))


def vul_invulvelden(tekst, niveau, org, aankoop, namen):
    return (tekst.replace('{{opdrachtgever}}', org)
                 .replace('{{aankoop}}', aankoop)
                 .replace('{{niveau}}', 'SEAL-%d' % niveau)
                 .replace('{{niveaunaam}}', namen[niveau])
                 .replace('{{gegevens}}', '[INVULLEN: namen van de gegevens of kolommen]')
                 .replace('{{datum}}', '[INVULLEN: datum]')
                 .replace('{{aantalMaatregelen}}', '[INVULLEN: aantal]'))


def artikelen_op_niveau(bronnen, niveau, tender=None):
    return [a for a in bronnen['artikelen']
            if niveau in a['niveaus'] and (not a.get('tendersoorten') or tender in a['tendersoorten'])]


def bijlagen_op_niveau(bronnen, niveau):
    return [b for b in bronnen['bijlagen'] if niveau in b['niveaus']]


def alinea(doc, tekst='', stijl_id=None):
    """Als doc.add_paragraph(tekst, style=...), maar met het stijl-id direct gezet.

    python-docx zoekt bij een stijlnaam per alinea alle stijlen na; dat was bijna de helft van de bouwtijd.
    """
    p = doc.add_paragraph(tekst)
    if stijl_id:
        p._p.style = stijl_id
    return p


def kop(doc, tekst, niveau):
    """Als doc.add_heading(tekst, niveau)."""
    return alinea(doc, tekst, 'Title' if niveau == 0 else 'Heading%d' % niveau)


def stempel(doc, disclaimer, extra=None):
    p = doc.add_paragraph()
    r = p.add_run('AI-CONCEPT. ' + disclaimer)
    r.bold = True
    r.font.color.rgb = ROOD
    if extra:
        r = doc.add_paragraph().add_run(extra)
        r.italic = True
        r.font.color.rgb = ROOD


def klein(doc, label, tekst):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Cm(0.8)
    r = p.add_run(label + ' ')
    r.bold = True
    r.font.size = Pt(8.5)
    r.font.color.rgb = GRIJS
    r = p.add_run(tekst)
    r.font.size = Pt(8.5)
    r.font.color.rgb = GRIJS


def maak_docx(bronnen, niveau, pad, dh=False, tender=None, opmaak=None):
    # opmaak: blok in de vorm van bronnen['denhaag'] (+ kleur, lettertype, organisatie); dh=True is de Haagse opmaak
    haags = opmaak or (bronnen['denhaag'] if dh else None)
    dh = haags is not None
    namen = bronnen['namen']
    org = haags.get('organisatie', 'Gemeente Den Haag') if dh else '[INVULLEN: opdrachtgever]'
    aankoop = '[INVULLEN: naam opdracht]'
    vul_tekst = lambda t: vul_invulvelden(t, niveau, org if not dh else 'Opdrachtgever', aankoop, namen)

    doc = Document()
    doc.styles['Normal'].font.name = (haags or {}).get('lettertype', 'Arial')
    doc.styles['Normal'].font.size = Pt(10)
    if dh and haags.get('kleur'):
        for stijl in ('Title', 'Heading 1', 'Heading 2'):
            doc.styles[stijl].font.color.rgb = RGBColor.from_string(haags['kleur'])
            doc.styles[stijl].font.name = haags.get('lettertype', 'Arial')

    if dh:
        for _ in range(6):
            doc.add_paragraph()
        for i, regel in enumerate(haags['voorblad']):
            p = doc.add_paragraph()
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            r = p.add_run(vul_invulvelden(regel, niveau, org, aankoop, namen))
            r.font.size = Pt(22 if i == 0 else 14)
            r.bold = (i in (0, 3))
            if haags.get('kleur') and i in (0, 3):
                r.font.color.rgb = RGBColor.from_string(haags['kleur'])
        for _ in range(4):
            doc.add_paragraph()
        p = doc.add_paragraph()
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run('Sjabloon voor gegevens op niveau SEAL-%d (%s)' % (niveau, namen[niveau]))
        r.font.size = Pt(11)
        stempel(doc, bronnen['disclaimer'], haags['let_op'])
        doc.add_page_break()
        doc.sections[0].footer.paragraphs[0].text = haags['voettekst'] + '        AI-concept, niet getoetst door een jurist'
        for i, regel in enumerate(haags['kop']):
            p = doc.add_paragraph()
            r = p.add_run(vul_invulvelden(regel, niveau, org, aankoop, namen))
            r.bold = True
            r.font.size = Pt(14 if i < 2 else 10)
        doc.add_paragraph().add_run('ONDERGETEKENDEN:').bold = True
        doc.add_paragraph('1. ' + haags['partij'])
        doc.add_paragraph('2. ' + haags['leverancier'])
    else:
        kop(doc, vul_invulvelden(bronnen['overeenkomst']['titel'], niveau, org, aankoop, namen), 0)
        doc.add_paragraph('Versimpeld contractsjabloon voor gegevens op niveau SEAL-%d (%s)' % (niveau, namen[niveau]))
        stempel(doc, bronnen['disclaimer'])
        doc.sections[0].footer.paragraphs[0].text = 'AI-concept, niet getoetst door een jurist'

    kop(doc, 'Hoe dit sjabloon is opgebouwd', 1)
    doc.add_paragraph('Niveau: SEAL-%d, %s. %s' % (niveau, namen[niveau], bronnen['duiding'][niveau]))
    doc.add_paragraph(
        'Elk artikel heeft drie vaste onderdelen: de eis zelf, de reden waarom de eis op dit niveau staat, en de bron. '
        'Bij elke eis staat of die in een bron is gevonden of door ons is afgeleid. De indeling van eisen over de niveaus '
        'is een eigen afleiding uit de definities van het EU Cloud Sovereignty Framework; '
        'het kader zelf schrijft geen contractteksten voor. Eisen die op dit niveau niet staan, zijn weggelaten omdat een eis '
        'in verhouding moet staan tot de opdracht (Aanbestedingswet 2012, artikel 1.10).'
    )
    weg = [a for a in bronnen['artikelen']
           if niveau not in a['niveaus'] and min(a['niveaus']) > niveau
           and (not a.get('tendersoorten') or tender in a['tendersoorten'])]
    if weg:
        doc.add_paragraph('Niet in dit sjabloon, wel op een hoger niveau: ' + '; '.join(
            sorted({'%s (vanaf SEAL-%d)' % (a['titel'], min(a['niveaus'])) for a in weg})) + '.')
    if dh:
        doc.add_paragraph(
            haags.get('opbouwtekst',
                      'Voorblad, partijomschrijving, ondertekening en paraafregel volgen de Concept Overeenkomst e-depot Den Haag '
                      '(aanbesteding 210162) en de Overeenkomst Nieuw Haags Bibliotheeksysteem (kenmerk 210078).')
            + ' Voorwaarden: ' + haags['voorwaarden'] + '. De artikelnummers van GIBIT in de bronvermeldingen komen uit GIBIT 2025.'
        )
    if not dh:
        kop(doc, 'Partijen', 1)
        for regel in bronnen['overeenkomst']['aanhef']:
            doc.add_paragraph(vul_tekst(regel))

    doc.add_paragraph().add_run('OVERWEGENDE DAT:' if dh else 'Overwegingen').bold = True
    for regel in bronnen['overeenkomst']['overwegingen']:
        alinea(doc, vul_tekst(regel), 'ListBullet')
    doc.add_paragraph().add_run('KOMEN OVEREEN ALS VOLGT:' if dh else 'Partijen komen overeen:').bold = True

    gekozen_art = artikelen_op_niveau(bronnen, niveau, tender)
    gekozen_bijl = bijlagen_op_niveau(bronnen, niveau)
    ids_in = {x['id'] for x in gekozen_art + gekozen_bijl}
    wet = [x for x in gekozen_art + gekozen_bijl
           if x['wettelijk']['altijd'] or x['wettelijk']['voorwaarde']]

    kop(doc, 'Wettelijke ondergrens', 1)
    doc.add_paragraph(
        'Deze onderdelen volgen uit wet- of regelgeving. Onderdelen zonder voorwaarde vormen de ondergrens en vallen niet af; '
        'bij een voorwaarde geldt de ondergrens alleen als aan de voorwaarde is voldaan. Afwijken kan alleen met onderbouwing.'
    )
    for x in wet:
        p = alinea(doc, stijl_id='ListBullet')
        p.add_run('%s: ' % x['titel']).bold = True
        p.add_run(x['ondergrens'])
        if x['wettelijk']['voorwaarde']:
            p.add_run(' (Geldt onder voorwaarde: %s)' % x['wettelijk']['voorwaardetekst'])
    if not wet:
        doc.add_paragraph('Op dit niveau en voor deze tendersoort zijn geen onderdelen met een wettelijke grondslag opgenomen.')

    hfd = None
    nr = 0
    for a in gekozen_art:
        if a['hoofdstuk'] != hfd:
            hfd = a['hoofdstuk']
            kop(doc, hfd.replace('continuiteit', 'continuïteit'), 1)
        nr += 1
        kop(doc, 'Artikel %d. %s' % (nr, a['titel']), 2)
        if a['datasoorten']:
            klein(doc, 'Alleen opnemen als', 'het contract persoonsgegevens bevat.')
        for i, lid in enumerate(a['tekst'], 1):
            doc.add_paragraph('%d.%d  %s' % (nr, i, vul_tekst(lid)))
        klein(doc, 'Reden:', a['reden'])
        klein(doc, 'Bron:', a['bron'])
        klein(doc, 'Status:', a['status'])
        w = a['wettelijk']
        if w['altijd']:
            klein(doc, 'Wettelijke ondergrens (altijd):', a['ondergrens'])
        elif w['voorwaarde']:
            klein(doc, 'Wettelijke ondergrens (onder voorwaarde):', a['ondergrens'] + '. Voorwaarde: ' + w['voorwaardetekst'])
        if a['svb']:
            klein(doc, 'SVB-maatregelen:', ', '.join(a['svb']))
        m = a['motivering']
        klein(doc, 'Grondslag:', m['grondslag'])
        klein(doc, 'Feiten:', m['feiten'])
        klein(doc, 'Afweging:', m['afweging'])
        klein(doc, 'Conclusie:', m['conclusie'])

    kop(doc, 'Ondertekening', 1)
    for regel in (haags['slot'] if dh else bronnen['overeenkomst']['slot']):
        doc.add_paragraph(regel)
    doc.add_page_break()

    for b in gekozen_bijl:
        kop(doc, b['titel'], 1)
        if b['datasoorten']:
            klein(doc, 'Alleen opnemen als', 'het contract persoonsgegevens bevat.')
        for regel in b['tekst']:
            doc.add_paragraph(vul_tekst(regel))
        klein(doc, 'Toelichting:', b['reden'])
        klein(doc, 'Bron:', b['bron'])

    kop(doc, 'Bijlage: Weggelaten eisen en waarom', 1)
    kop(doc, 'Eisen uit deze generator die niet zijn opgenomen', 2)
    for x in bronnen['alle']:
        if x['id'] in ids_in:
            continue
        lo, hi = min(x['niveaus']), max(x['niveaus'])
        if x['soort'] == 'artikel' and x.get('tendersoorten') and tender not in x['tendersoorten'] and niveau in x['niveaus']:
            reden = 'Tender: ' + (x['afvalreden_tender'] or 'Hoort niet bij deze tendersoort.')
        elif niveau < lo:
            reden = 'Niveau: %s (geldt vanaf SEAL-%d)' % (x['afvalreden_niveau'], lo)
        elif niveau > hi:
            reden = 'Op SEAL-%d vervangen door een strengere variant van deze eis (geldt t/m SEAL-%d).' % (niveau, hi)
        else:
            reden = 'Niveau: ' + x['afvalreden_niveau']
        alinea(doc, '%s (%s): %s' % (x['titel'], x['id'], reden), 'ListBullet')

    kop(doc, 'SVB-maatregelen zonder eis in dit sjabloon', 2)
    doc.add_paragraph('Concept-maatregelen uit ATLAS (SVB), geen vastgesteld beleid.')
    for m in bronnen['svb']:
        soort, tekst = svb_status(m, ids_in, niveau, bronnen['eis_van'], bronnen['svb_zonder_eis'])
        if soort == 'gedekt':
            continue
        alinea(doc, '%s %s: %s' % (m['id'], m['title'], tekst), 'ListBullet')

    kop(doc, 'Bronnen', 1)
    for s in bronnen['bronnen']:
        if s['id'].startswith('dh-') and not (dh and not opmaak):
            continue
        alinea(doc, '%s. %s Geraadpleegd: %s.' % (s['label'], (s['url'] + ' ') if s['url'] else '', s['gelezen']), 'ListBullet')
    for s in (opmaak or {}).get('extra_bronnen', []):
        doc.add_paragraph('%s. %s Geraadpleegd: %s.' % (s['label'], s['url'] + ' ', s['gelezen']), style='List Bullet')

    os.makedirs(os.path.dirname(pad), exist_ok=True)
    doc.save(pad)
    return pad, nr


def maak_xlsx(bronnen, pad):
    wb = Workbook()
    kop = Font(bold=True, color='FFFFFF')
    vulk = PatternFill('solid', fgColor='154273')

    def blad(naam, kolommen, rijen, breedtes):
        ws = wb.create_sheet(naam)
        ws.append(kolommen)
        for cel in ws[1]:
            cel.font = kop
            cel.fill = vulk
        for rij in rijen:
            ws.append(rij)
        for i, breedte in enumerate(breedtes):
            ws.column_dimensions[chr(65 + i)].width = breedte
        for rij in ws.iter_rows(min_row=2):
            for cel in rij:
                cel.alignment = Alignment(wrap_text=True, vertical='top')
        ws.freeze_panes = 'A2'
        return ws

    ws = wb.active
    ws.title = 'Leeswijzer'
    ws.column_dimensions['A'].width = 120
    for regel in [
        'Bronnenoverzicht aanbestedingscontracten IT-uitbesteding en eisen per SEAL-niveau',
        'AI-CONCEPT. ' + bronnen['disclaimer'],
        '',
        'Bronnen: welke stukken zijn gebruikt en hoe grondig ze zijn gelezen. "Alleen op naam" betekent: niet op artikel gecontroleerd.',
        'Opbouw contracten: hoe bestaande leidraden en overeenkomsten zijn ingedeeld.',
        'Eisenmatrix: elke eis met tekst, reden, bron en status, en een kruisje per niveau waarin de eis staat.',
        'Status "gevonden": de eis staat in de genoemde bron. Status "afgeleid": eigen afleiding, vooral de keuze op welk niveau een eis hoort.',
        'De indeling van eisen over SEAL-niveaus is in geen enkele bron voorgeschreven en is dus altijd een afleiding. Het kader zelf geeft alleen de definities per niveau.',
        'Den Haag: de opmaakkenmerken die uit Haagse stukken zijn overgenomen voor het demo-sjabloon.',
        'Niet gebruikt: DACC-matrix en andere inhoud die alleen op Alkemio staat.',
    ]:
        ws.append([regel])
    ws['A1'].font = Font(bold=True, size=14)
    ws['A2'].font = Font(bold=True, color='B00020')

    blad('Bronnen', ['Id', 'Bron', 'Soort', 'Gebruikt voor', 'Hoe geraadpleegd (9 dec 2026)', 'URL'],
         [[s['id'], s['label'], s['soort'], s['gebruikt'], s['gelezen'], s['url']] for s in bronnen['bronnen']],
         [14, 60, 20, 60, 34, 60])
    blad('Opbouw contracten', ['Document', 'Bron-id', 'Indeling'],
         [[o['document'], o['bron_id'], o['indeling']] for o in bronnen['opbouw']], [44, 14, 130])
    blad('Eisenmatrix',
         ['Id', 'Hoofdstuk', 'Titel', 'SEAL-0', 'SEAL-1', 'SEAL-2', 'SEAL-3', 'SEAL-4', 'Alleen bij', 'Eistekst',
          'Reden', 'Bron', 'Status', 'Grondslag', 'Feiten', 'Afweging', 'Conclusie', 'SVB', 'Wettelijk', 'Ondergrens', 'Afvalredenen'],
         [[a['id'], a['hoofdstuk'], a['titel']]
          + ['x' if n in a['niveaus'] else '' for n in range(5)]
          + [', '.join((a['datasoorten'] or []) + (['tender: ' + ', '.join(a['tendersoorten'])] if a.get('tendersoorten') else [])),
             '\n'.join('%d. %s' % (i, l) for i, l in enumerate(a['tekst'], 1)),
             a['reden'], a['bron'], a['status']]
          + [a['motivering'][k] for k in ('grondslag', 'feiten', 'afweging', 'conclusie')]
          + [', '.join(a['svb']),
             'altijd' if a['wettelijk']['altijd'] else (
                 'voorwaarde: ' + a['wettelijk']['voorwaardetekst']
                 if a['wettelijk']['voorwaarde'] else 'nee'),
             a['ondergrens'],
             'Niveau: %s\nTender: %s' % (a['afvalreden_niveau'], a['afvalreden_tender'] or '-')]
          for a in bronnen['artikelen']],
         [20, 22, 34, 8, 8, 8, 8, 8, 16, 80, 60, 46, 22, 60, 60, 60, 60, 28, 10, 28, 70])
    blad('SVB-dekking', ['Id', 'Titel', 'Profiel', 'Niveaus', 'Bron', 'Bestemming', 'Geldt voor', 'Onze eisen', 'Reden niet opgenomen'],
         [[m['id'], m['title'], m['profile'], ', '.join(m['levels']), m['source_label'], m['bestemming'],
           ', '.join(m['geldtVoor']), ', '.join(bronnen['eis_van'].get(m['id'], [])),
           bronnen['svb_zonder_eis'][m['id']]['reden'] if m['id'] in bronnen['svb_zonder_eis'] else '']
          for m in bronnen['svb']],
         [14, 50, 8, 22, 40, 18, 22, 40, 80])
    blad('Bijlagen', ['Letter', 'Titel', 'Niveaus', 'Inhoud', 'Toelichting', 'Bron'],
         [[b['id'], b['titel'], ', '.join('SEAL-%d' % n for n in b['niveaus']), '\n'.join(b['tekst']), b['reden'], b['bron']]
          for b in bronnen['bijlagen']],
         [8, 40, 30, 90, 50, 40])
    haags = bronnen['denhaag']
    blad('Den Haag', ['Onderdeel', 'Overgenomen uit Haagse stukken', 'Bron-id'],
         [['Voorblad (volgorde)', ' / '.join(haags['voorblad']), 'dh-edepot, dh-bieb'],
          ['Kop binnenwerk', ' / '.join(haags['kop']), 'dh-bieb'],
          ['Omschrijving gemeente', haags['partij'], 'dh-edepot'],
          ['Omschrijving leverancier', haags['leverancier'], 'dh-edepot'],
          ['Ondertekening', ' | '.join(haags['slot']).replace('\t', '  /  '), 'dh-edepot, dh-bieb'],
          ['Voettekst', haags['voettekst'], 'dh-edepot'],
          ['Voorwaarden', haags['voorwaarden'], 'dh-voorwaarden'],
          ['Let op', haags['let_op'], '']],
         [26, 120, 22])
    blad('Tendersoorten', ['Id', 'Tendersoort', 'Groep', 'Standaard SEAL', 'Typische datasoorten', 'Extra artikelen'],
         [[t['id'], t['label'], t['groep'], 'SEAL-%d' % t['seal'], '; '.join(t['datasoorten']), ', '.join(t['extra'])]
          for t in bronnen['tendersoorten']],
         [18, 40, 22, 12, 60, 70])

    os.makedirs(os.path.dirname(pad), exist_ok=True)
    wb.save(pad)
    return pad


def _js_eis_velden(eis):
    velden = dict(vorm=eis['vorm'], verband=eis['verband'], letop=eis['letop'])
    if eis.get('motivering_knockout'):
        velden['motivering_knockout'] = eis['motivering_knockout']
    w = eis['wettelijk']
    velden['svb'] = eis['svb']
    velden['wettelijk'] = dict(altijd=w['altijd'], voorwaarde=w['voorwaarde'], voorwaardeTekst=w['voorwaardetekst'])
    velden['ondergrens'] = eis['ondergrens']
    velden['afvalredenNiveau'] = eis['afvalreden_niveau']
    velden['afvalredenTender'] = eis['afvalreden_tender'] or ''
    return velden


def maak_sjabloon_teksten_js(bronnen, pad):
    obj = dict(
        status='concept',
        disclaimer=bronnen['disclaimer'],
        bronnen=[dict(id=s['id'], label=s['label'], url=s['url'], geraadpleegd=s['gelezen'], gecontroleerdOp=bronnen['peildatum'])
                 for s in bronnen['bronnen']],
        overeenkomst=bronnen['overeenkomst'],
        peildatum=bronnen['peildatum'],
        artikelen=[dict(
            id=a['id'], titel=a['titel'], hoofdstuk=a['hoofdstuk'], niveaus=seal_labels(a['niveaus']),
            alsSoort=a['datasoorten'], leden=a['tekst'], toelichting=a['reden'], bron=a['bron'], status=a['status'],
            motivering=a['motivering'],
            **({'alsTender': a['tendersoorten']} if a.get('tendersoorten') else {}),
            **_js_eis_velden(a),
        ) for a in bronnen['artikelen']],
        bijlagen=[dict(
            id=b['id'], titel=b['titel'], niveaus=seal_labels(b['niveaus']), alsSoort=b['datasoorten'],
            inhoud=b['tekst'], toelichting=b['reden'], bron=b['bron'], motivering=b['motivering'],
            **_js_eis_velden(b),
        ) for b in bronnen['bijlagen']],
        svbMaatregelen=[dict(
            id=m['id'], titel=m['title'], niveaus=seal_labels(svb_niveaus(m)), bron=m['source_label'],
            bestemming=m['bestemming'], geldtVoor=m['geldtVoor'], eisen=bronnen['eis_van'].get(m['id'], []),
            redenNietOpgenomen=bronnen['svb_zonder_eis'][m['id']]['reden'] if m['id'] in bronnen['svb_zonder_eis'] else '',
        ) for m in bronnen['svb']],
        opmaak={'gemeente-den-haag': bronnen['denhaag']},
    )
    js = (
        '(function (root) {\n  var CS = root.CS = root.CS || {};\n  // ' + bronnen['disclaimer']
        + '\n  // Gegenereerd door contracten/generator/maak.py uit contracten/regels/eisen.yaml en generator/bron/. Alleen data, niet met de hand wijzigen.\n  CS.sjabloonTeksten = '
        + json.dumps(obj, ensure_ascii=False, separators=(',', ':'))
        + ';\n  if (typeof module !== "undefined" && module.exports) { module.exports = CS.sjabloonTeksten; }\n})(typeof window !== "undefined" ? window : globalThis);\n'
    )
    os.makedirs(os.path.dirname(pad), exist_ok=True)
    with open(pad, 'w', encoding='utf-8') as f:
        f.write(js)
    return pad


def maak_tendersoorten_js(bronnen, pad):
    items = [dict(id=t['id'], label=t['label'], groep=t['groep'], seal='seal%d' % t['seal'],
                  datasoorten=t['datasoorten'], extra=t['extra'])
             for t in bronnen['tendersoorten']]
    js = (
        '(function (root) {\n  var CS = root.CS = root.CS || {};\n  // ' + bronnen['disclaimer']
        + '\n  // Gegenereerd door contracten/generator/maak.py uit generator/bron/tendersoorten.yaml. Alleen data, niet met de hand wijzigen.\n  CS.tendersoorten = '
        + json.dumps(items, ensure_ascii=False, separators=(',', ':'))
        + ';\n  if (typeof module !== "undefined" && module.exports) { module.exports = CS.tendersoorten; }\n})(typeof window !== "undefined" ? window : globalThis);\n'
    )
    os.makedirs(os.path.dirname(pad), exist_ok=True)
    with open(pad, 'w', encoding='utf-8') as f:
        f.write(js)
    return pad


def organisatie_opmaak(bronnen):
    """{id: opmaakblok} uit database/organisaties.yaml; de inhoud van de sjablonen is voor iedereen gelijk."""
    doc = _lees_yaml(ORGANISATIES_YAML)
    uit = {}
    for oid, o in doc['organisaties'].items():
        naam = o['naam'].replace(' (ministerie)', '')
        uit[oid] = dict(
            organisatie=naam, kleur=o['kleur']['hex'], lettertype=o['lettertype']['word'],
            voorblad=['Concept Overeenkomst {{aankoop}}', '[INVULLEN: dienst]', '[INVULLEN: looptijd]', naam, '-', '[Leverancier]'],
            kop=['OVEREENKOMST', '{{aankoop}}', 'Kenmerk [INVULLEN: aanbestedingsnummer]'],
            partij=o['partij'], leverancier=bronnen['denhaag']['leverancier'],
            slot=['Aldus op de laatste van de twee hierna genoemde data overeengekomen en in tweevoud ondertekend,',
                  '%s, [datum]\t[Plaats], [datum]' % o['plaats'], '[functienaam ondertekenaar]\t[naam Leverancier]',
                  '[naam ondertekenaar]\t[functie en naam ondertekenaar]'],
            voettekst=('Paraaf Opdrachtgever:            Paraaf Leverancier:' if o.get('paraafregel') else naam + ', concept'),
            voorwaarden='ICT: %s; overig: %s (status: %s)' % (o['voorwaarden']['ict'], o['voorwaarden']['overig'], o['voorwaarden']['status']),
            opbouwtekst='Opbouw: ' + o['opbouw'] + ' Kleur #%s (%s), lettertype in Word: %s.' % (
                o['kleur']['hex'], o['kleur']['status'], o['lettertype']['word']),
            extra_bronnen=o['bronnen'],
            let_op=doc['demo_markering'].format(naam=naam))
    return uit


_WERKER = {}


def _start_werker(bronnen):
    _WERKER['bronnen'] = bronnen


def _maak_docx_taak(taak):
    niveau, pad, dh, tender, opmaak = taak
    return maak_docx(_WERKER['bronnen'], niveau, pad, dh=dh, tender=tender, opmaak=opmaak)


def maak_alle_docx(bronnen, taken, processen=None):
    """Maak de Word-bestanden uit taken = [(niveau, pad, dh, tender, opmaak)], verdeeld over processen.

    Geeft de uitkomsten van maak_docx in de volgorde van taken. Een fout in een proces komt hier naar boven.
    """
    processen = min(processen or os.cpu_count() or 1, len(taken))
    if processen <= 1:
        return [maak_docx(bronnen, n, pad, dh=dh, tender=tender, opmaak=o) for n, pad, dh, tender, o in taken]
    with ProcessPoolExecutor(max_workers=processen, initializer=_start_werker, initargs=(bronnen,)) as pool:
        return list(pool.map(_maak_docx_taak, taken))


def uitvoerpaden(basis):
    contracten = os.path.join(basis, 'contracten')
    sjablonen = os.path.join(contracten, 'sjablonen')
    return dict(
        algemeen=os.path.join(sjablonen, 'algemeen'),
        den_haag=os.path.join(sjablonen, 'den-haag'),
        per_tendersoort=os.path.join(sjablonen, 'per-tendersoort'),
        organisaties=os.path.join(contracten, 'organisaties'),
        xlsx=os.path.join(sjablonen, 'bronnenoverzicht-aanbestedingscontracten.xlsx'),
        sjabloon_teksten=os.path.join(basis, 'contracten', 'generator', 'uit', 'sjabloon-teksten.js'),
        tendersoorten=os.path.join(basis, 'contracten', 'generator', 'uit', 'tendersoorten.js'),
        eisen_yaml=os.path.join(contracten, 'regels', 'eisen.yaml'),
    )


def genereer(uit_map=None):
    basis = os.path.abspath(uit_map) if uit_map else REPO
    paden = uitvoerpaden(basis)
    bronnen = laad_bronnen()

    taken = []
    for n in range(5):
        taken.append((n, os.path.join(paden['algemeen'], 'sjabloon-seal%d.docx' % n), False, None, None))
        taken.append((n, os.path.join(paden['den_haag'], 'den-haag-sjabloon-seal%d.docx' % n), True, None, None))
    aantal_per_niveau = len(taken)
    for t in bronnen['tendersoorten']:
        doel = os.path.join(paden['per_tendersoort'], '%s-seal%d.docx' % (t['id'], t['seal']))
        taken.append((t['seal'], doel, False, t['id'], None))
    # sjablonen per organisatie: opmaak en voorwaardenkader uit database/organisaties.yaml
    organisaties = organisatie_opmaak(bronnen)
    for oid, opmaak in organisaties.items():
        for n in range(5):
            doel = os.path.join(paden['organisaties'], '%s-sjabloon-seal%d.docx' % (oid, n))
            taken.append((n, doel, False, None, opmaak))

    uitkomsten = maak_alle_docx(bronnen, taken)
    for (n, _, _, _, _), (p, nr) in zip(taken[:aantal_per_niveau], uitkomsten):
        print(os.path.basename(p), nr, 'artikelen', len(bijlagen_op_niveau(bronnen, n)), 'bijlagen')

    print(maak_xlsx(bronnen, paden['xlsx']))
    print(maak_sjabloon_teksten_js(bronnen, paden['sjabloon_teksten']))
    print(maak_tendersoorten_js(bronnen, paden['tendersoorten']), len(bronnen['tendersoorten']))

    print('per tendersoort', len(bronnen['tendersoorten']), 'sjablonen')
    print('organisaties', len(organisaties), 'x 5 sjablonen')

    if uit_map:
        os.makedirs(os.path.dirname(paden['eisen_yaml']), exist_ok=True)
        with open(paden['eisen_yaml'], 'w', encoding='utf-8') as f:
            yaml.safe_dump(bronnen['eisen_doc'], f, allow_unicode=True, sort_keys=False, width=110)
        print('regels/eisen.yaml (genormaliseerde kopie)', len(bronnen['alle']), 'eisen')

    if REGELS_MAP not in sys.path:
        sys.path.insert(0, REGELS_MAP)
    import selecteer as SEL
    SEL.valideer()
    print('regels/selectie.yaml gevalideerd tegen eisen.yaml')


def main(argv=None):
    parser = argparse.ArgumentParser(description='Genereer contractsjablonen, bronnenoverzicht en browserdata.')
    parser.add_argument('--uit', help='Schrijf alle uitvoer onder deze map in plaats van de vaste plekken in de repo.')
    opties = parser.parse_args(argv)
    genereer(opties.uit)


if __name__ == '__main__':
    main()
