"""Conceptovereenkomst in dezelfde soort als de Haagse e-depot-overeenkomst, voor andere organisaties.

Bron: Bijlage 4 Conceptovereenkomst e-depot Den Haag (aanbesteding 210162, 11-2-2022, TenderNed),
als tekst in bron/den-haag-e-depot-2022.txt. De tekst blijft gelijk; per organisatie veranderen alleen
de partij, het adres, de vertegenwoordiging, het kenmerk, het lettertype en het logo(vak).
Huisstijlwaarden komen uit database/huisstijlen.json (bron per waarde).

Gebruik: python3 contracten/conceptovereenkomst/maak.py <uitmap>
"""
import json, re, sys, copy
from pathlib import Path
from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH, WD_BREAK, WD_TAB_ALIGNMENT
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import qn, nsdecls
from docx.shared import Pt, Cm, RGBColor

HIER = Path(__file__).resolve().parent
ROOD = RGBColor(0xFF, 0x00, 0x00)

# ------------------------------------------------------------------ organisaties
ORG = {
    'den-haag': dict(huisstijl='Den Haag', naam='Den Haag', voluit='Gemeente Den Haag', afdeling='DPZ',
        partij='De gemeente Den Haag, zetelende te 2511 BT Den Haag aan het Spui 70, te dezen rechtsgeldig vertegenwoordigd door [functie, naam], daartoe aangewezen door de Burgemeester van Den Haag krachtens artikel 171 Gemeentewet en artikel 10:3, eerste lid Algemene Wet Bestuursrecht, hierna te noemen: Opdrachtgever,',
        plaats='Den Haag', kenmerk='210162', publicatie='20 december 2021', rijk=False),
    'amsterdam': dict(huisstijl='Amsterdam', naam='Amsterdam', voluit='Gemeente Amsterdam', afdeling='[directie]',
        partij='De gemeente Amsterdam, zetelende te 1011 PN Amsterdam aan de Amstel 1, te dezen rechtsgeldig vertegenwoordigd door [functie, naam], daartoe gemachtigd door de Burgemeester van Amsterdam krachtens artikel 171 Gemeentewet en artikel 10:3, eerste lid Algemene Wet Bestuursrecht, hierna te noemen: Opdrachtgever,',
        plaats='Amsterdam', kenmerk='[kenmerk]', publicatie='[datum]', rijk=False),
    'rotterdam': dict(huisstijl='Rotterdam', naam='Rotterdam', voluit='Gemeente Rotterdam', afdeling='[cluster]',
        partij='De gemeente Rotterdam, zetelende te 3011 AD Rotterdam aan de Coolsingel 40, te dezen rechtsgeldig vertegenwoordigd door [functie, naam], daartoe gemachtigd door de Burgemeester van Rotterdam krachtens artikel 171 Gemeentewet en artikel 10:3, eerste lid Algemene Wet Bestuursrecht, hierna te noemen: Opdrachtgever,',
        plaats='Rotterdam', kenmerk='[kenmerk]', publicatie='[datum]', rijk=False),
    'purmerend': dict(huisstijl='Purmerend', naam='Purmerend', voluit='Gemeente Purmerend', afdeling='[afdeling]',
        partij='De gemeente Purmerend, zetelende te 1441 DM Purmerend aan de Purmersteenweg 42, te dezen rechtsgeldig vertegenwoordigd door [functie, naam], daartoe gemachtigd door de Burgemeester van Purmerend krachtens artikel 171 Gemeentewet en artikel 10:3, eerste lid Algemene Wet Bestuursrecht, hierna te noemen: Opdrachtgever,',
        plaats='Purmerend', kenmerk='[kenmerk]', publicatie='[datum]', rijk=False),
    'rijk-bzk': dict(huisstijl='Rijksoverheid', naam='Ministerie van BZK', voluit='Ministerie van Binnenlandse Zaken en Koninkrijksrelaties', afdeling='[directie]',
        partij='De Staat der Nederlanden, waarvan de zetel is gevestigd te Den Haag, te dezen vertegenwoordigd door de Minister van Binnenlandse Zaken en Koninkrijksrelaties, namens deze [functie, naam], krachtens het Mandaatbesluit van het ministerie van Binnenlandse Zaken en Koninkrijksrelaties, hierna te noemen: Opdrachtgever,',
        plaats='Den Haag', kenmerk='[kenmerk]', publicatie='[datum]', rijk=True),
}

# ------------------------------------------------------------------ bron lezen
def lees_bron():
    regels = (HIER / 'bron' / 'den-haag-e-depot-2022.txt').read_text(encoding='utf-8').split('\n')
    weg = re.compile(r'^\s*(Overeenkomst E-depot Den Haag\s+Pagina \d+ van \d+|Paraaf Opdrachtgever:\s+Paraaf Leverancier:)\s*$')
    regels = [r.rstrip() for r in regels if not weg.match(r)]
    # Voorblad (regels tot "OVEREENKOMST") en ondertekening (vanaf "Aldus") apart.
    i0 = next(i for i, r in enumerate(regels) if r.strip() == 'ONDERGETEKENDEN,')
    i1 = next(i for i, r in enumerate(regels) if r.startswith('Aldus op de laatste'))
    blokken, huidig = [], None

    def sluit():
        nonlocal huidig
        if huidig: huidig['tekst'] = re.sub(r'\s+', ' ', huidig['tekst']).strip(); blokken.append(huidig)
        huidig = None

    lijstnummers = []
    for r in regels[i0:i1]:
        s = r.strip()
        if not s: sluit(); continue
        ins = len(r) - len(r.lstrip())
        m_art = re.match(r'^Artikel \d+:', s)
        m_lid = re.match(r'^(\d+\.\d+)\s{2,}(.*)$', s)
        m_li = re.match(r'^(\d{1,2}\.|[a-h]\.)\s{2,}(.*)$', s)
        if m_art: sluit(); blokken.append(dict(soort='artikel', tekst=s)); continue
        if s in ('ONDERGETEKENDEN,', 'OVERWEGENDE DAT:', 'VERKLAREN TE ZIJN OVEREENGEKOMEN ALS VOLGT:'):
            sluit(); blokken.append(dict(soort='kop', tekst=s)); continue
        if m_lid: sluit(); huidig = dict(soort='lid', nr=m_lid.group(1), tekst=m_lid.group(2)); continue
        if m_li: sluit(); huidig = dict(soort='li', nr=m_li.group(1), tekst=m_li.group(2), diep=ins > 3); continue
        if re.match(r'^(\d{1,2}\.|[a-h]\.)$', s): lijstnummers.append(s); continue
        if huidig is None and lijstnummers:
            huidig = dict(soort='li', nr=lijstnummers.pop(0), tekst=s, diep=True); sluit(); continue
        if huidig is None:
            # Begrip (kort, zonder punt) of losse alinea.
            if len(s) < 40 and not s.endswith(('.', ',', ':', ';')) and not s[0].islower():
                blokken.append(dict(soort='begrip', tekst=s)); continue
            huidig = dict(soort='p', tekst=s); continue
        huidig['tekst'] += ' ' + s
    sluit()
    return blokken


def pas_aan(t, o):
    """Vervang alleen wat de organisatie aanwijst; de rest van de tekst blijft gelijk."""
    if o['naam'] == 'Den Haag': return t
    t = t.replace('e-depot Den Haag', 'e-depot ' + o['naam'])
    t = re.sub(r'Den\s+Haag met kenmerk 21016\b', o['naam'] + ' met kenmerk ' + o['kenmerk'], t)
    t = re.sub(r'kenmerk 21016\b', 'kenmerk ' + o['kenmerk'], t)
    t = t.replace('210162', o['kenmerk']).replace('20 december 2021', o['publicatie'])
    if o['rijk']:
        t = re.sub(r'artikel (\d+(?:\.\d+)?) GIBIT-? ?2020', r'artikel [\1 ARBIT-2022]', t)
        t = re.sub(r'artikel (\d+(?:\.\d+)?) GIBIT2020', r'artikel [\1 ARBIT-2022]', t)
        t = t.replace('de Gemeentelijke inkoopvoorwaarden bij IT, versie maart 2021 (GIBIT-2020)', 'de Algemene Rijksvoorwaarden bij IT-overeenkomsten 2022 (ARBIT-2022)')
        t = t.replace('de Gemeentelijke inkoopvoorwaarden bij IT, versie 2020 (GIBIT- 2020)', 'de Algemene Rijksvoorwaarden bij IT-overeenkomsten 2022 (ARBIT-2022)')
        t = re.sub(r'GIBIT-? ?2020', 'ARBIT-2022', t)
    return t

# ------------------------------------------------------------------ docx-hulp
def runs_met_rood(p, tekst, font, grootte, vet=False, cursief=False):
    for stuk in re.split(r'(\[[^\]]*\])', tekst):
        if not stuk: continue
        r = p.add_run(stuk); r.font.name = font; r.font.size = Pt(grootte); r.bold = vet; r.italic = cursief
        r._element.rPr.rFonts.set(qn('w:eastAsia'), font)
        if stuk.startswith('['): r.font.color.rgb = ROOD
    return p

def veld(p, code, font, grootte):
    for soort, tekst in (('begin', None), (None, code), ('separate', None), (None, None), ('end', None)):
        r = p.add_run(); r.font.name = font; r.font.size = Pt(grootte)
        if soort: e = OxmlElement('w:fldChar'); e.set(qn('w:fldCharType'), soort); r._element.append(e)
        elif tekst: e = OxmlElement('w:instrText'); e.set(qn('xml:space'), 'preserve'); e.text = ' %s ' % tekst; r._element.append(e)
        else: r.text = '1'

def koplogo(sectie, logo):
    """Klein logo van de verzender links in de kop van elke pagina; verder is de opmaak voor iedereen gelijk."""
    if not (logo and Path(logo).exists()): return
    kop = sectie.header
    p = kop.paragraphs[0] if kop.paragraphs else kop.add_paragraph()
    p.add_run().add_picture(str(logo), height=Cm(1.0))

def watermerk(sectie):
    """Groot grijs CONCEPT schuin over elke pagina, zoals in het Haagse stuk."""
    kop = sectie.header
    p = kop.paragraphs[0] if kop.paragraphs else kop.add_paragraph()
    xml = ('<w:r %s><w:pict><v:shapetype id="_x0000_t136" coordsize="21600,21600" o:spt="136" adj="10800" path="m@7,l@8,m@5,21600l@6,21600e">'
           '<v:path textpathok="t" o:connecttype="custom"/><v:textpath on="t" fitshape="t"/></v:shapetype>'
           '<v:shape id="ConceptWatermerk" o:spid="_x0000_s2049" type="#_x0000_t136" style="position:absolute;margin-left:0;margin-top:0;width:520pt;height:130pt;rotation:315;z-index:-251654144;mso-position-horizontal:center;mso-position-horizontal-relative:margin;mso-position-vertical:center;mso-position-vertical-relative:margin" fillcolor="#c8c8c8" stroked="f">'
           '<v:fill opacity=".5"/><v:textpath style="font-family:&quot;Georgia&quot;;font-size:1pt" string="CONCEPT"/></v:shape></w:pict></w:r>') % (nsdecls('w') + ' xmlns:v="urn:schemas-microsoft-com:vml" xmlns:o="urn:schemas-microsoft-com:office:office"')
    p._p.append(parse_xml(xml))

def voet(sectie, titel, font):
    f = sectie.footer
    p = f.paragraphs[0]
    p.paragraph_format.tab_stops.add_tab_stop(Cm(16), WD_TAB_ALIGNMENT.RIGHT)
    pPr = p._p.get_or_add_pPr(); b = OxmlElement('w:pBdr'); t = OxmlElement('w:top')
    for k, v in (('w:val', 'single'), ('w:sz', '4'), ('w:space', '1'), ('w:color', '000000')): t.set(qn(k), v)
    b.append(t); pPr.append(b)
    runs_met_rood(p, titel + '\t', font, 7)
    runs_met_rood(p, 'Pagina ', font, 7); veld(p, 'PAGE', font, 7); runs_met_rood(p, ' van ', font, 7); veld(p, 'NUMPAGES', font, 7)
    q = f.add_paragraph(); q.paragraph_format.tab_stops.add_tab_stop(Cm(16), WD_TAB_ALIGNMENT.RIGHT)
    q.paragraph_format.space_before = Pt(6)
    runs_met_rood(q, 'Paraaf Opdrachtgever:\tParaaf Leverancier:', font, 7)

def logovak(doc, o, hs, font, logo=None):
    p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before = Pt(110)
    p.paragraph_format.line_spacing = 1.0  # anders knipt de vaste regelafstand het logo af
    if logo and Path(logo).exists():
        p.add_run().add_picture(str(logo), height=Cm(2.6)); return
    # Logovak: naam van de organisatie in een kader, in de eigen huisstijlkleur. Geen beeldmerk (hergebruik niet zonder toestemming).
    r = p.add_run('  ' + o['voluit'] + '  '); r.font.name = font; r.font.size = Pt(16); r.bold = True
    r.font.color.rgb = RGBColor.from_string(hs['kleur'])
    rPr = r._element.get_or_add_rPr(); bdr = OxmlElement('w:bdr')
    for k, v in (('w:val', 'single'), ('w:sz', '12'), ('w:space', '4'), ('w:color', hs['kleur'])): bdr.set(qn(k), v)
    rPr.append(bdr)

# ------------------------------------------------------------------ document
def maak(sleutel, uit, logo=None):
    o = ORG[sleutel]
    hs = json.loads((HIER.parent.parent / 'database' / 'huisstijlen.json').read_text(encoding='utf-8'))[o['huisstijl']]
    font = hs['font']; z = hs['zetspiegel']; G = z['grootte_pt']  # zetspiegel: gemeten in echte TenderNed-stukken (zie huisstijlen.json)
    if logo is None and str(hs.get('logo', '')).startswith('logos/'):
        logo = HIER.parent.parent / 'database' / hs['logo'].replace('.svg', '.png')
    doc = Document()
    st = doc.styles['Normal']; st.font.name = font; st.font.size = Pt(G); st.element.rPr.rFonts.set(qn('w:eastAsia'), font)
    st.paragraph_format.space_after = Pt(z['na_pt']); st.paragraph_format.line_spacing = Pt(z['regel_pt'])  # vaste regelafstand
    sec = doc.sections[0]
    sec.page_width, sec.page_height = Cm(21), Cm(29.7)
    m = z['marge_cm']; sec.left_margin, sec.right_margin, sec.top_margin, sec.bottom_margin = Cm(m['links']), Cm(m['rechts']), Cm(m['boven']), Cm(m['onder'])
    titel = 'Overeenkomst E-depot ' + o['naam']
    watermerk(sec); voet(sec, titel, font)  # logo alleen groot op het voorblad, één keer

    # Voorblad
    logovak(doc, o, hs, font, logo)
    T = z['titel_pt']  # Den Haag: alle regels van het voorblad Georgia 14 pt vet (gemeten)
    for tekst, grootte, voor in (('Concept Overeenkomst e-depot ' + o['naam'], T, 60), (o['afdeling'], T, 4), ('[2022-2030]', T, 4),
                                  (o['voluit'], T, 4), ('-', T, 4), ('[Leverancier]', T, 4)):
        p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_before = Pt(voor)
        p.paragraph_format.line_spacing = 1.0; p.paragraph_format.space_after = Pt(0)
        runs_met_rood(p, tekst, font, grootte, vet=True)
    doc.add_paragraph().add_run().add_break(WD_BREAK.PAGE)

    # Kop pagina 2
    for t in ('OVEREENKOMST', 'e-depot ' + o['naam'], 'Kenmerk ' + o['kenmerk']):
        p = doc.add_paragraph(); p.alignment = WD_ALIGN_PARAGRAPH.CENTER; p.paragraph_format.space_after = Pt(0)
        runs_met_rood(p, t, font, G, vet=(t == 'OVEREENKOMST' or t.startswith('e-depot')))
    doc.add_paragraph()

    blokken = lees_bron()
    eerste_partij = True
    for b in blokken:
        t = pas_aan(b['tekst'], o)
        if b['soort'] == 'kop':
            p = doc.add_paragraph(); p.paragraph_format.space_before = Pt(8); runs_met_rood(p, t, font, G, vet=True); continue
        if b['soort'] == 'artikel':
            p = doc.add_paragraph(); p.paragraph_format.space_before = Pt(12); p.paragraph_format.keep_with_next = True
            runs_met_rood(p, t, font, G, vet=True); continue
        if b['soort'] == 'begrip':
            p = doc.add_paragraph(); p.paragraph_format.space_after = Pt(0); p.paragraph_format.keep_with_next = True
            runs_met_rood(p, t, font, G, vet=True); continue
        if b['soort'] == 'li' and b['nr'] == '1.' and eerste_partij and t.startswith('De gemeente Den Haag'):
            t = o['partij']; eerste_partij = False
        p = doc.add_paragraph()
        pf = p.paragraph_format
        if b['soort'] in ('lid', 'li'):
            inspring = Cm(1.0) if b['soort'] == 'lid' or not b.get('diep') else Cm(1.8)
            pf.left_indent = inspring; pf.first_line_indent = -Cm(1.0 if b['soort'] == 'lid' else 0.7)
            pf.tab_stops.add_tab_stop(inspring)
            runs_met_rood(p, b['nr'] + '\t', font, G)
        p.alignment = WD_ALIGN_PARAGRAPH.JUSTIFY
        # Partijen en kernbegrippen vet, zoals in het origineel.
        for stuk in re.split(r'(\bOpdrachtgever,$|\bLeverancier,$|\bPartijen\b(?= en elk)|\bPartij$)', t):
            if stuk: runs_met_rood(p, stuk, font, G, vet=stuk.rstrip(',') in ('Opdrachtgever', 'Leverancier', 'Partijen', 'Partij'))

    # Ondertekening
    p = doc.add_paragraph(); p.paragraph_format.space_before = Pt(12)
    runs_met_rood(p, 'Aldus op de laatste van de twee hierna genoemde data overeengekomen en in tweevoud ondertekend,', font, G)
    tab = doc.add_table(rows=3, cols=2); tab.alignment = WD_TABLE_ALIGNMENT.LEFT
    links = [o['plaats'] + ', [datum]', '', '[functienaam ondertekenaar]\n[naam ondertekenaar]']
    rechts = ['[Plaats], [datum]', '', '[naam Leverancier]\n[functie en naam ondertekenaar]']
    for i in range(3):
        for j, kol in enumerate((links, rechts)):
            c = tab.cell(i, j); c.paragraphs[0].paragraph_format.space_before = Pt(36 if i == 2 else 18)
            for k, regel in enumerate(kol[i].split('\n')):
                q = c.paragraphs[0] if k == 0 else c.add_paragraph()
                runs_met_rood(q, regel, font, G)
    p = doc.add_paragraph(); p.paragraph_format.space_before = Pt(30)
    bron = ('Demo: nagebouwd door een hackathonteam naar de openbare Conceptovereenkomst e-depot Den Haag (bijlage 4, aanbesteding 210162, TenderNed). '
            'Alleen partij, adres, vertegenwoordiging, kenmerk, lettertype en logo zijn aangepast. Geen document van ' + o['voluit'] + '.')
    if o['rijk']:
        bron += ' Voor het Rijk is GIBIT-2020 vervangen door ARBIT-2022; de artikelverwijzingen tussen [ ] moet een jurist nalopen.'
    r = runs_met_rood(p, '' , font, 7)
    rr = p.add_run(bron); rr.font.name = font; rr.font.size = Pt(7); rr.font.color.rgb = RGBColor(0x66, 0x66, 0x66)
    naam = 'conceptovereenkomst-e-depot-' + sleutel + '.docx'
    doc.save(Path(uit) / naam)
    return naam


if __name__ == '__main__':
    uit = Path(sys.argv[1] if len(sys.argv) > 1 else '.'); uit.mkdir(parents=True, exist_ok=True)
    logos = Path(sys.argv[2]) if len(sys.argv) > 2 else None  # anders: logo uit database/huisstijlen.json
    for k in ORG:
        print(maak(k, uit, (logos / (k + '.png')) if logos else None))
