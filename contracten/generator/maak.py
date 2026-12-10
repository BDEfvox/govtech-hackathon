# -*- coding: utf-8 -*-
import json, os, re, sys
from docx import Document
from docx.shared import Pt, RGBColor, Cm
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.section import WD_SECTION
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill
import data as D
import tenders as T
import markt as MK
for _x in T.EXTRA + MK.MARKT_EXTRA:
    D.ARTIKELEN.append(dict(_x, alsSoort=_x.get('alsSoort')))
import yaml
import koppeling as K
import vorm as V
K.KOPPELING.update(MK.KOPPELING)
K.splits_wettelijk(K.KOPPELING)
import motiveringen_basis as MB
import motiveringen_tender as MT
MOTIVERING = dict(MB.MOTIVERING); MOTIVERING.update(MT.MOTIVERING); MOTIVERING.update(MK.MOTIVERING)
PEILDATUM = '2026-12-09'
for _x in D.ARTIKELEN + D.BIJLAGEN:
    assert _x['id'] in MOTIVERING, 'geen motivering voor %s' % _x['id']
HIER = os.path.dirname(os.path.abspath(__file__))
SVB = yaml.safe_load(open(os.environ.get('SVB_YAML', os.path.join(HIER, 'bron', 'svb-maatregelen.yaml')), encoding='utf-8'))['requirements']
assert len(SVB) == 113
_ALLE = D.ARTIKELEN + D.BIJLAGEN
for _x in _ALLE:
    assert _x['id'] in K.KOPPELING, 'geen koppeling voor %s' % _x['id']
EIS_VAN = {}
for _x in _ALLE:
    for _m in K.KOPPELING[_x['id']]['svb']: EIS_VAN.setdefault(_m, []).append(_x['id'])
for _m in SVB:
    assert (_m['id'] in EIS_VAN) != (_m['id'] in K.SVB_REDEN), 'SVB-maatregel %s: eis of reden, niet beide/geen' % _m['id']
def kp(i): return K.KOPPELING[i]
def svbniv(m): return sorted(int(l.split('-')[1]) for l in m['levels'])
BESTEMMINGEN = ('contract', 'pve', 'gunning', 'geschiktheid', 'eigen-organisatie', 'nvt-scope')
def bestemming(m):
    """(bestemming, geldtVoor) voor SVB-maatregel m: contract als een artikel of bijlage hem dekt, anders uit K.SVB_BESTEMMING."""
    if m['id'] in EIS_VAN:
        art = {a['id']: a for a in D.ARTIKELEN}
        tenders = [art[i] for i in EIS_VAN[m['id']] if i in art]
        if tenders and all(a.get('alsTender') for a in tenders) and len(tenders) == len(EIS_VAN[m['id']]):
            return 'contract', sorted({t for a in tenders for t in a['alsTender']})
        return 'contract', ['alle']
    return K.SVB_BESTEMMING[m['id']]
for _m in SVB: _m['bestemming'], _m['geldtVoor'] = bestemming(_m)
# test: elke maatregel precies een geldige bestemming; per niveau de som 28/72/113 en 0 zonder bestemming
_ids = {x['id'] for x in _ALLE}
for _n, _tot in ((2, 28), (3, 72), (4, 113)):
    _per = {}
    for _m in SVB:
        if _n in svbniv(_m):
            assert _m['bestemming'] in BESTEMMINGEN and _m['geldtVoor'], 'geen bestemming: ' + _m['id']
            _per[_m['bestemming']] = _per.get(_m['bestemming'], 0) + 1
    assert sum(_per.values()) == _tot, (_n, _per)
    print('SEAL-%d: %d maatregelen, bestemming %s' % (_n, sum(_per.values()), _per))
for _m in SVB:
    for _e in EIS_VAN.get(_m['id'], []): assert _e in _ids, 'verwijzing naar onbekend id %s' % _e
def svb_status(m, ids, n):
    """(soort, tekst) voor SVB-maatregel m in sjabloon op niveau n met opgenomen ids."""
    if n not in svbniv(m): return ('buiten', 'Buiten dit niveau: de maatregel geldt vanaf SEAL-%d.' % min(svbniv(m)))
    if m['id'] in K.SVB_REDEN: return ('geen', K.SVB_REDEN[m['id']])
    dek = [i for i in EIS_VAN[m['id']] if i in ids]
    if dek: return ('gedekt', 'Gedekt door: ' + ', '.join(dek))
    return ('afval', 'Onze eis (%s) staat niet in dit sjabloon: valt af op niveau of tendersoort.' % ', '.join(EIS_VAN[m['id']]))
TENDER = None  # gezet bij sjabloon per tendersoort

OUT = sys.argv[1]
os.makedirs(os.path.join(OUT, 'den-haag'), exist_ok=True)
ROOD = RGBColor(0xB0, 0x00, 0x20); GRIJS = RGBColor(0x55, 0x55, 0x55)

def vul(t, n, org, aankoop):
    return (t.replace('{{opdrachtgever}}', org).replace('{{aankoop}}', aankoop)
             .replace('{{niveau}}', 'SEAL-%d' % n).replace('{{niveaunaam}}', D.NAMEN[n])
             .replace('{{gegevens}}', '[INVULLEN: namen van de gegevens of kolommen]')
             .replace('{{datum}}', '[INVULLEN: datum]').replace('{{aantalMaatregelen}}', '[INVULLEN: aantal]'))

def arts(n): return [a for a in D.ARTIKELEN if n in a['niveaus'] and (not a.get('alsTender') or TENDER in a['alsTender'])]
def bijl(n): return [b for b in D.BIJLAGEN if n in b['niveaus']]

def stempel(doc, extra=None):
    p = doc.add_paragraph(); r = p.add_run('AI-CONCEPT. ' + D.DISCLAIMER); r.bold = True; r.font.color.rgb = ROOD
    if extra:
        r = doc.add_paragraph().add_run(extra); r.italic = True; r.font.color.rgb = ROOD

def klein(doc, label, tekst):
    p = doc.add_paragraph(); p.paragraph_format.left_indent = Cm(0.8)
    r = p.add_run(label + ' '); r.bold = True; r.font.size = Pt(8.5); r.font.color.rgb = GRIJS
    r = p.add_run(tekst); r.font.size = Pt(8.5); r.font.color.rgb = GRIJS

def maak_docx(n, dh=False, opmaak=None):
    # opmaak: blok in de vorm van D.DENHAAG (+ id, kleur, lettertype, organisatie); dh=True is de Haagse opmaak
    H = opmaak or (D.DENHAAG if dh else None)
    dh = H is not None
    org = H.get('organisatie', 'Gemeente Den Haag') if dh else '[INVULLEN: opdrachtgever]'
    aankoop = '[INVULLEN: naam opdracht]'
    v = lambda t: vul(t, n, org if not dh else 'Opdrachtgever', aankoop)
    doc = Document()
    doc.styles['Normal'].font.name = (H or {}).get('lettertype', 'Arial'); doc.styles['Normal'].font.size = Pt(10)
    if dh and H.get('kleur'):
        for st in ('Title', 'Heading 1', 'Heading 2'):
            doc.styles[st].font.color.rgb = RGBColor.from_string(H['kleur']); doc.styles[st].font.name = H.get('lettertype', 'Arial')
    if dh:
        for _ in range(6): doc.add_paragraph()
        for i, regel in enumerate(H['voorblad']):
            p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
            r = p.add_run(vul(regel, n, org, aankoop)); r.font.size = Pt(22 if i == 0 else 14); r.bold = (i in (0, 3))
            if H.get('kleur') and i in (0, 3): r.font.color.rgb = RGBColor.from_string(H['kleur'])
        for _ in range(4): doc.add_paragraph()
        p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER
        r = p.add_run('Sjabloon voor gegevens op niveau SEAL-%d (%s)' % (n, D.NAMEN[n])); r.font.size = Pt(11)
        stempel(doc, H['let_op'])
        doc.add_page_break()
        doc.sections[0].footer.paragraphs[0].text = H['voettekst'] + '        AI-concept, niet getoetst door een jurist'
        for i, regel in enumerate(H['kop']):
            p = doc.add_paragraph(); r = p.add_run(vul(regel, n, org, aankoop)); r.bold = True; r.font.size = Pt(14 if i < 2 else 10)
        doc.add_paragraph().add_run('ONDERGETEKENDEN:').bold = True
        doc.add_paragraph('1. ' + H['partij']); doc.add_paragraph('2. ' + H['leverancier'])
    else:
        doc.add_heading(vul(D.OVEREENKOMST['titel'], n, org, aankoop), 0)
        doc.add_paragraph('Versimpeld contractsjabloon voor gegevens op niveau SEAL-%d (%s)' % (n, D.NAMEN[n]))
        stempel(doc)
        doc.sections[0].footer.paragraphs[0].text = 'AI-concept, niet getoetst door een jurist'
    # verantwoording
    doc.add_heading('Hoe dit sjabloon is opgebouwd', 1)
    doc.add_paragraph('Niveau: SEAL-%d, %s. %s' % (n, D.NAMEN[n], D.DUIDING[n]))
    doc.add_paragraph('Elk artikel heeft drie vaste onderdelen: de eis zelf, de reden waarom de eis op dit niveau staat, en de bron. '
                      'Bij elke eis staat of die in een bron is gevonden of door ons is afgeleid. De indeling van eisen over de niveaus is een eigen afleiding uit de definities van het EU Cloud Sovereignty Framework; '
                      'het kader zelf schrijft geen contractteksten voor. Eisen die op dit niveau niet staan, zijn weggelaten omdat een eis in verhouding moet staan tot de opdracht (Aanbestedingswet 2012, artikel 1.10).')
    weg = [a for a in D.ARTIKELEN if n not in a['niveaus'] and min(a['niveaus']) > n and (not a.get('alsTender') or TENDER in a['alsTender'])]
    if weg:
        doc.add_paragraph('Niet in dit sjabloon, wel op een hoger niveau: ' + '; '.join(sorted({'%s (vanaf SEAL-%d)' % (a['titel'], min(a['niveaus'])) for a in weg})) + '.')
    if dh:
        doc.add_paragraph(H.get('opbouwtekst', 'Voorblad, partijomschrijving, ondertekening en paraafregel volgen de Concept Overeenkomst e-depot Den Haag (aanbesteding 210162) en de Overeenkomst Nieuw Haags Bibliotheeksysteem (kenmerk 210078).') + ' Voorwaarden: ' + H['voorwaarden'] + '. De artikelnummers van GIBIT in de bronvermeldingen komen uit GIBIT 2025.')
    if not dh:
        doc.add_heading('Partijen', 1)
        for r in D.OVEREENKOMST['aanhef']: doc.add_paragraph(v(r).replace('Opdrachtgever, gevestigd', org + ', gevestigd') if False else vul(r, n, org, aankoop))
    doc.add_paragraph().add_run('OVERWEGENDE DAT:' if dh else 'Overwegingen').bold = True
    for r in D.OVEREENKOMST['overwegingen']: doc.add_paragraph(v(r), style='List Bullet')
    doc.add_paragraph().add_run('KOMEN OVEREEN ALS VOLGT:' if dh else 'Partijen komen overeen:').bold = True
    ids_in = {x['id'] for x in arts(n) + bijl(n)}
    wet = [x for x in arts(n) + bijl(n) if kp(x['id'])['wettelijk']['altijd'] or kp(x['id'])['wettelijk']['voorwaarde']]
    doc.add_heading('Wettelijke ondergrens', 1)
    doc.add_paragraph('Deze onderdelen volgen uit wet- of regelgeving. Onderdelen zonder voorwaarde vormen de ondergrens en vallen niet af; bij een voorwaarde geldt de ondergrens alleen als aan de voorwaarde is voldaan. Afwijken kan alleen met onderbouwing.')
    for x in wet:
        p = doc.add_paragraph(style='List Bullet'); p.add_run('%s: ' % x['titel']).bold = True; p.add_run(kp(x['id'])['ondergrens'])
        if kp(x['id'])['wettelijk']['voorwaarde']: p.add_run(' (Geldt onder voorwaarde: %s)' % kp(x['id'])['wettelijk']['voorwaardeTekst'])
    if not wet: doc.add_paragraph('Op dit niveau en voor deze tendersoort zijn geen onderdelen met een wettelijke grondslag opgenomen.')
    hfd = None; nr = 0
    for a in arts(n):
        if a['hoofdstuk'] != hfd:
            hfd = a['hoofdstuk']; doc.add_heading(hfd.replace('continuiteit', 'continuïteit'), 1)
        nr += 1
        doc.add_heading('Artikel %d. %s' % (nr, a['titel']), 2)
        if a['alsSoort']:
            klein(doc, 'Alleen opnemen als', 'het contract persoonsgegevens bevat.')
        for i, lid in enumerate(a['leden'], 1):
            doc.add_paragraph('%d.%d  %s' % (nr, i, v(lid)))
        klein(doc, 'Reden:', a['reden']); klein(doc, 'Bron:', a['bron']); klein(doc, 'Status:', a['status'])
        w = kp(a['id'])['wettelijk']
        if w['altijd']: klein(doc, 'Wettelijke ondergrens (altijd):', kp(a['id'])['ondergrens'])
        elif w['voorwaarde']: klein(doc, 'Wettelijke ondergrens (onder voorwaarde):', kp(a['id'])['ondergrens'] + '. Voorwaarde: ' + w['voorwaardeTekst'])
        if kp(a['id'])['svb']: klein(doc, 'SVB-maatregelen:', ', '.join(kp(a['id'])['svb']))
        m = MOTIVERING[a['id']]
        klein(doc, 'Grondslag:', m['grondslag']); klein(doc, 'Feiten:', m['feiten'])
        klein(doc, 'Afweging:', m['afweging']); klein(doc, 'Conclusie:', m['conclusie'])
    doc.add_heading('Ondertekening', 1)
    for r in (H['slot'] if dh else D.OVEREENKOMST['slot']): doc.add_paragraph(r)
    doc.add_page_break()
    for b in bijl(n):
        doc.add_heading(b['titel'], 1)
        if b['alsSoort']: klein(doc, 'Alleen opnemen als', 'het contract persoonsgegevens bevat.')
        for r in b['inhoud']: doc.add_paragraph(v(r))
        klein(doc, 'Toelichting:', b['toelichting']); klein(doc, 'Bron:', b['bron'])
    doc.add_heading('Bijlage: Weggelaten eisen en waarom', 1)
    doc.add_heading('Eisen uit deze generator die niet zijn opgenomen', 2)
    for x in _ALLE:
        if x in arts(n) or x in bijl(n): continue
        k = kp(x['id'])
        lo, hi = min(x['niveaus']), max(x['niveaus'])
        if x in D.ARTIKELEN and x.get('alsTender') and TENDER not in x['alsTender'] and n in x['niveaus']:
            r = 'Tender: ' + (k['afvalreden_tender'] or 'Hoort niet bij deze tendersoort.')
        elif n < lo:
            r = 'Niveau: %s (geldt vanaf SEAL-%d)' % (k['afvalreden_niveau'], lo)
        elif n > hi:
            r = 'Op SEAL-%d vervangen door een strengere variant van deze eis (geldt t/m SEAL-%d).' % (n, hi)
        else:
            r = 'Niveau: ' + k['afvalreden_niveau']
        doc.add_paragraph('%s (%s): %s' % (x['titel'], x['id'], r), style='List Bullet')
    doc.add_heading('SVB-maatregelen zonder eis in dit sjabloon', 2)
    doc.add_paragraph('Concept-maatregelen uit ATLAS (SVB), geen vastgesteld beleid.')
    for m in SVB:
        so, t = svb_status(m, ids_in, n)
        if so == 'gedekt': continue
        doc.add_paragraph('%s %s: %s' % (m['id'], m['title'], t), style='List Bullet')
    doc.add_heading('Bronnen', 1)
    for s in D.BRONNEN:
        if s['id'].startswith('dh-') and not (dh and not opmaak): continue
        doc.add_paragraph('%s. %s Geraadpleegd: %s.' % (s['label'], (s['url'] + ' ') if s['url'] else '', s['gelezen']), style='List Bullet')
    for s in (opmaak or {}).get('extra_bronnen', []):
        doc.add_paragraph('%s. %s Geraadpleegd: %s.' % (s['label'], s['url'] + ' ', s['gelezen']), style='List Bullet')
    if opmaak:
        os.makedirs(os.path.join(OUT, 'organisaties'), exist_ok=True)
        pad = os.path.join(OUT, 'organisaties', '%s-sjabloon-seal%d.docx' % (opmaak['id'], n))
        doc.save(pad); return pad, nr
    pad = os.path.join(OUT, 'den-haag' if dh else '', ('den-haag-' if dh else '') + 'sjabloon-seal%d.docx' % n)
    doc.save(pad); return pad, nr

def maak_xlsx():
    wb = Workbook(); kop = Font(bold=True, color='FFFFFF'); vulk = PatternFill('solid', fgColor='154273')
    def blad(naam, kolommen, rijen, breedtes):
        ws = wb.create_sheet(naam); ws.append(kolommen)
        for c in ws[1]: c.font = kop; c.fill = vulk
        for r in rijen: ws.append(r)
        for i, b in enumerate(breedtes): ws.column_dimensions[chr(65 + i)].width = b
        for row in ws.iter_rows(min_row=2):
            for c in row: c.alignment = Alignment(wrap_text=True, vertical='top')
        ws.freeze_panes = 'A2'; return ws
    ws = wb.active; ws.title = 'Leeswijzer'; ws.column_dimensions['A'].width = 120
    for r in ['Bronnenoverzicht aanbestedingscontracten IT-uitbesteding en eisen per SEAL-niveau',
              'AI-CONCEPT. ' + D.DISCLAIMER, '',
              'Bronnen: welke stukken zijn gebruikt en hoe grondig ze zijn gelezen. "Alleen op naam" betekent: niet op artikel gecontroleerd.',
              'Opbouw contracten: hoe bestaande leidraden en overeenkomsten zijn ingedeeld.',
              'Eisenmatrix: elke eis met tekst, reden, bron en status, en een kruisje per niveau waarin de eis staat.',
              'Status "gevonden": de eis staat in de genoemde bron. Status "afgeleid": eigen afleiding, vooral de keuze op welk niveau een eis hoort.',
              'De indeling van eisen over SEAL-niveaus is in geen enkele bron voorgeschreven en is dus altijd een afleiding. Het kader zelf geeft alleen de definities per niveau.',
              'Den Haag: de opmaakkenmerken die uit Haagse stukken zijn overgenomen voor het demo-sjabloon.',
              'Niet gebruikt: DACC-matrix en andere inhoud die alleen op Alkemio staat.']:
        ws.append([r])
    ws['A1'].font = Font(bold=True, size=14); ws['A2'].font = Font(bold=True, color='B00020')
    blad('Bronnen', ['Id', 'Bron', 'Soort', 'Gebruikt voor', 'Hoe geraadpleegd (9 dec 2026)', 'URL'],
         [[s['id'], s['label'], s['soort'], s['gebruikt'], s['gelezen'], s['url']] for s in D.BRONNEN], [14, 60, 20, 60, 34, 60])
    blad('Opbouw contracten', ['Document', 'Bron-id', 'Indeling'], [list(o) for o in D.OPBOUW], [44, 14, 130])
    blad('Eisenmatrix', ['Id', 'Hoofdstuk', 'Titel', 'SEAL-0', 'SEAL-1', 'SEAL-2', 'SEAL-3', 'SEAL-4', 'Alleen bij', 'Eistekst', 'Reden', 'Bron', 'Status', 'Grondslag', 'Feiten', 'Afweging', 'Conclusie', 'SVB', 'Wettelijk', 'Ondergrens', 'Afvalredenen'],
         [[a['id'], a['hoofdstuk'], a['titel']] + ['x' if n in a['niveaus'] else '' for n in range(5)] +
          [', '.join((a['alsSoort'] or []) + (['tender: ' + ', '.join(a['alsTender'])] if a.get('alsTender') else [])), '\n'.join('%d. %s' % (i, l) for i, l in enumerate(a['leden'], 1)), a['reden'], a['bron'], a['status']] +
          [MOTIVERING[a['id']][k] for k in ('grondslag', 'feiten', 'afweging', 'conclusie')] +
          [', '.join(kp(a['id'])['svb']), 'altijd' if kp(a['id'])['wettelijk']['altijd'] else ('voorwaarde: ' + kp(a['id'])['wettelijk']['voorwaardeTekst'] if kp(a['id'])['wettelijk']['voorwaarde'] else 'nee'), kp(a['id'])['ondergrens'],
           'Niveau: %s\nTender: %s' % (kp(a['id'])['afvalreden_niveau'], kp(a['id'])['afvalreden_tender'] or '-')]
          for a in D.ARTIKELEN], [20, 22, 34, 8, 8, 8, 8, 8, 16, 80, 60, 46, 22, 60, 60, 60, 60, 28, 10, 28, 70])
    blad('SVB-dekking', ['Id', 'Titel', 'Profiel', 'Niveaus', 'Bron', 'Bestemming', 'Geldt voor', 'Onze eisen', 'Reden niet opgenomen'],
         [[m['id'], m['title'], m['profile'], ', '.join(m['levels']), m['source_label'], m['bestemming'], ', '.join(m['geldtVoor']), ', '.join(EIS_VAN.get(m['id'], [])), K.SVB_REDEN.get(m['id'], '')] for m in SVB],
         [14, 50, 8, 22, 40, 18, 22, 40, 80])
    blad('Bijlagen', ['Letter', 'Titel', 'Niveaus', 'Inhoud', 'Toelichting', 'Bron'],
         [[b['id'], b['titel'], ', '.join('SEAL-%d' % n for n in b['niveaus']), '\n'.join(b['inhoud']), b['toelichting'], b['bron']] for b in D.BIJLAGEN], [8, 40, 30, 90, 50, 40])
    H = D.DENHAAG
    blad('Den Haag', ['Onderdeel', 'Overgenomen uit Haagse stukken', 'Bron-id'],
         [['Voorblad (volgorde)', ' / '.join(H['voorblad']), 'dh-edepot, dh-bieb'], ['Kop binnenwerk', ' / '.join(H['kop']), 'dh-bieb'],
          ['Omschrijving gemeente', H['partij'], 'dh-edepot'], ['Omschrijving leverancier', H['leverancier'], 'dh-edepot'],
          ['Ondertekening', ' | '.join(H['slot']).replace('\t', '  /  '), 'dh-edepot, dh-bieb'], ['Voettekst', H['voettekst'], 'dh-edepot'],
          ['Voorwaarden', H['voorwaarden'], 'dh-voorwaarden'], ['Let op', H['let_op'], '']], [26, 120, 22])
    blad('Tendersoorten', ['Id', 'Tendersoort', 'Groep', 'Standaard SEAL', 'Typische datasoorten', 'Extra artikelen'],
         [[t['id'], t['label'], t['groep'], 'SEAL-%d' % t['seal'], '; '.join(t['datasoorten']), ', '.join(t['extra'])] for t in T.TENDERSOORTEN], [18, 40, 22, 12, 60, 70])
    pad = os.path.join(OUT, 'bronnenoverzicht-aanbestedingscontracten.xlsx'); wb.save(pad); return pad

def jsk(i):
    k = kp(i)
    return dict(**V.vorm_velden(dict(id=i, wettelijk=k['wettelijk'])), svb=k['svb'], wettelijk=k['wettelijk'], ondergrens=k['ondergrens'], afvalredenNiveau=k['afvalreden_niveau'], afvalredenTender=k['afvalreden_tender'])

def maak_js():
    S = lambda ns: ['seal%d' % n for n in ns]
    obj = dict(status='concept', disclaimer=D.DISCLAIMER,
               bronnen=[dict(id=s['id'], label=s['label'], url=s['url'], geraadpleegd=s['gelezen'], gecontroleerdOp=PEILDATUM) for s in D.BRONNEN],
               overeenkomst=D.OVEREENKOMST,
               peildatum=PEILDATUM,
               artikelen=[dict(id=a['id'], titel=a['titel'], hoofdstuk=a['hoofdstuk'], niveaus=S(a['niveaus']), alsSoort=a['alsSoort'],
                               leden=a['leden'], toelichting=a['reden'], bron=a['bron'], status=a['status'], motivering=MOTIVERING[a['id']], **({'alsTender': a['alsTender']} if a.get('alsTender') else {}), **jsk(a['id'])) for a in D.ARTIKELEN],
               bijlagen=[dict(id=b['id'], titel=b['titel'], niveaus=S(b['niveaus']), alsSoort=b['alsSoort'], inhoud=b['inhoud'],
                              toelichting=b['toelichting'], bron=b['bron'], motivering=MOTIVERING[b['id']], **jsk(b['id'])) for b in D.BIJLAGEN],
               svbMaatregelen=[dict(id=m['id'], titel=m['title'], niveaus=['seal%d' % x for x in svbniv(m)], bron=m['source_label'], bestemming=m['bestemming'], geldtVoor=m['geldtVoor'], eisen=EIS_VAN.get(m['id'], []), redenNietOpgenomen=K.SVB_REDEN.get(m['id'], '')) for m in SVB],
               opmaak={'gemeente-den-haag': D.DENHAAG})
    js = ('(function (root) {\n  var CS = root.CS = root.CS || {};\n  // ' + D.DISCLAIMER +
          '\n  // Gegenereerd uit de eisenmatrix (bronnenoverzicht-aanbestedingscontracten.xlsx). Alleen data, geen logica.\n  CS.sjabloonTeksten = ' +
          json.dumps(obj, ensure_ascii=False, indent=2).replace('\n', '\n  ') +
          ';\n  if (typeof module !== "undefined" && module.exports) { module.exports = CS.sjabloonTeksten; }\n})(typeof window !== "undefined" ? window : globalThis);\n')
    pad = os.path.join(OUT, 'sjabloon-teksten.js'); open(pad, 'w', encoding='utf-8').write(js); return pad

for n in range(5):
    for dh in (False, True):
        p, nr = maak_docx(n, dh); print(os.path.basename(p), nr, 'artikelen', len(bijl(n)), 'bijlagen')
print(maak_xlsx()); print(maak_js())
tjs = ('(function (root) {\n  var CS = root.CS = root.CS || {};\n  // ' + D.DISCLAIMER + '\n  // Gegenereerd uit generator/tenders.py. Alleen data, geen logica.\n  CS.tendersoorten = ' +
       json.dumps([dict(id=t['id'], label=t['label'], groep=t['groep'], seal='seal%d' % t['seal'], datasoorten=t['datasoorten'], extra=t['extra']) for t in T.TENDERSOORTEN], ensure_ascii=False, indent=2).replace('\n', '\n  ') +
       ';\n  if (typeof module !== "undefined" && module.exports) { module.exports = CS.tendersoorten; }\n})(typeof window !== "undefined" ? window : globalThis);\n')
open(os.path.join(OUT, 'tendersoorten.js'), 'w', encoding='utf-8').write(tjs); print('tendersoorten.js', len(T.TENDERSOORTEN))
# maximaal sjabloon per tendersoort (op de standaard-SEAL van die soort)
os.makedirs(os.path.join(OUT, 'per-tendersoort'), exist_ok=True)
for t in T.TENDERSOORTEN:
    TENDER = t['id']
    p, nr = maak_docx(t['seal'], False)
    doel = os.path.join(OUT, 'per-tendersoort', '%s-seal%d.docx' % (t['id'], t['seal'])); os.replace(p, doel)
print('per tendersoort', len(T.TENDERSOORTEN), 'sjablonen')
TENDER = None
for n in range(5): maak_docx(n, False)  # algemene sjablonen herstellen
alle = {a['id'] for a in D.ARTIKELEN}
for t in T.TENDERSOORTEN: assert set(t['extra']) <= alle, t['id']
# controles
ids = [a['id'] for a in D.ARTIKELEN]; assert len(ids) == len(set(ids))
for a in D.ARTIKELEN: assert a['reden'] and a['bron'] and a['status'], a['id']
_zonder = [x['id'] for x in _ALLE if x['id'] not in V.VERBAND or not V.vorm_velden(dict(id=x['id'], wettelijk=kp(x['id'])['wettelijk']))['verband']]
assert not _zonder, 'eisen zonder vorm/verband/letop: %s' % _zonder
print('0 eisen zonder vorm, verband en letop van', len(_ALLE))
print(len(D.ARTIKELEN), 'artikelobjecten;', 'em-dash' if any('—' in json.dumps(a, ensure_ascii=False) for a in D.ARTIKELEN) else 'geen em-dash')

# eisenbibliotheek als losse configuratie (regels/eisen.yaml); regels/selectie.yaml is handwerk en wordt hier gevalideerd
import regels_export as RE
_REGELS = os.path.join(HIER, '..', 'regels')
os.makedirs(_REGELS, exist_ok=True)
print('regels/eisen.yaml', RE.schrijf_eisen(os.path.join(_REGELS, 'eisen.yaml'), D.ARTIKELEN, D.BIJLAGEN, K.KOPPELING, MOTIVERING, PEILDATUM, D.DISCLAIMER), 'eisen')
sys.path.insert(0, _REGELS)
import selecteer as SEL
SEL.valideer(); print('regels/selectie.yaml gevalideerd tegen eisen.yaml')

# sjablonen per organisatie (opmaak en voorwaardenkader uit database/organisaties.yaml; inhoud gelijk voor iedereen)
_ORG = yaml.safe_load(open(os.path.join(HIER, '..', '..', 'database', 'organisaties.yaml'), encoding='utf-8'))
for _id, _o in _ORG['organisaties'].items():
    _naam = _o['naam'].replace(' (ministerie)', '')
    _H = dict(id=_id, organisatie=_naam, kleur=_o['kleur']['hex'], lettertype=_o['lettertype']['word'],
              voorblad=['Concept Overeenkomst {{aankoop}}', '[INVULLEN: dienst]', '[INVULLEN: looptijd]', _naam, '-', '[Leverancier]'],
              kop=['OVEREENKOMST', '{{aankoop}}', 'Kenmerk [INVULLEN: aanbestedingsnummer]'],
              partij=_o['partij'], leverancier=D.DENHAAG['leverancier'],
              slot=['Aldus op de laatste van de twee hierna genoemde data overeengekomen en in tweevoud ondertekend,',
                    '%s, [datum]\t[Plaats], [datum]' % _o['plaats'], '[functienaam ondertekenaar]\t[naam Leverancier]',
                    '[naam ondertekenaar]\t[functie en naam ondertekenaar]'],
              voettekst=('Paraaf Opdrachtgever:            Paraaf Leverancier:' if _o.get('paraafregel') else _naam + ', concept'),
              voorwaarden='ICT: %s; overig: %s (status: %s)' % (_o['voorwaarden']['ict'], _o['voorwaarden']['overig'], _o['voorwaarden']['status']),
              opbouwtekst='Opbouw: ' + _o['opbouw'] + ' Kleur #%s (%s), lettertype in Word: %s.' % (_o['kleur']['hex'], _o['kleur']['status'], _o['lettertype']['word']),
              extra_bronnen=_o['bronnen'],
              let_op=_ORG['demo_markering'].format(naam=_naam))
    for n in range(5): maak_docx(n, opmaak=_H)
print('organisaties', len(_ORG['organisaties']), 'x 5 sjablonen')
