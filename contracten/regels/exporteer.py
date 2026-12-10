# -*- coding: utf-8 -*-
"""Exporteer een eisenset naar Markdown of Word (.docx). Deterministisch, geen taalmodel.

    python3 exporteer.py --casus bag-purmerend --uit bag.docx
    python3 exporteer.py --niveau 2 --tendersoort ict-saas --omvang saas --veldgroepen naam,email --uit set.md

Het formaat volgt uit de extensie van --uit (.md of .docx).
"""
import argparse, os, re, sys
import yaml

HIER = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HIER)
import maak_casussen as M  # noqa: E402


def md_naar_docx(md, pad):
    """Zet de Markdown uit maak_casussen (koppen, opsommingen, tabellen, alinea's) om naar .docx."""
    from docx import Document
    from docx.shared import Pt
    d = Document()
    d.styles['Normal'].font.name = 'Calibri'
    d.styles['Normal'].font.size = Pt(10)
    regels = md.split('\n')
    i = 0

    def inline(par, tekst):
        for j, stuk in enumerate(re.split(r'\*\*', tekst)):
            stuk = stuk.replace('`', '')
            if stuk:
                par.add_run(stuk).bold = (j % 2 == 1)

    while i < len(regels):
        r = regels[i]
        if r.startswith('#'):
            n = len(r) - len(r.lstrip('#'))
            d.add_heading(r[n:].strip(), level=min(n, 3))
        elif r.startswith('| '):
            blok = []
            while i < len(regels) and regels[i].startswith('|'):
                if not regels[i].startswith('|---'):
                    blok.append([c.strip() for c in regels[i].strip().strip('|').split(' | ')])
                i += 1
            t = d.add_table(rows=len(blok), cols=len(blok[0]))
            t.style = 'Table Grid'
            cellen = t._cells  # één keer: t.cell() bouwt deze lijst bij elke aanroep opnieuw op
            for ri, rij in enumerate(blok):
                for ci, cel in enumerate(rij[:len(blok[0])]):
                    p = cellen[ri * len(blok[0]) + ci].paragraphs[0]
                    inline(p, cel)
                    if ri == 0:
                        for run in p.runs:
                            run.bold = True
            continue
        elif r.startswith('- '):
            inline(d.add_paragraph(style='List Bullet'), r[2:])
        elif r.strip():
            inline(d.add_paragraph(), r)
        i += 1
    import datetime, io, zipfile
    d.core_properties.created = d.core_properties.modified = datetime.datetime(2026, 1, 1)
    buf = io.BytesIO()
    d.save(buf)
    # Vaste datum in het zip-archief: dezelfde invoer geeft byte-gelijke .docx.
    with zipfile.ZipFile(io.BytesIO(buf.getvalue())) as zin, \
            zipfile.ZipFile(pad, 'w', zipfile.ZIP_DEFLATED) as zuit:
        for item in zin.infolist():
            info = zipfile.ZipInfo(item.filename, date_time=(2026, 1, 1, 0, 0, 0))
            info.compress_type = zipfile.ZIP_DEFLATED
            zuit.writestr(info, zin.read(item.filename))


def schrijf(md, pad):
    if pad.endswith('.docx'):
        md_naar_docx(md, pad)
    else:
        open(pad, 'w', encoding='utf-8').write(md)


def main(argv=None):
    a = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    a.add_argument('--casus', help='naam uit casussen.yaml')
    a.add_argument('--niveau', type=int, choices=range(0, 5))
    a.add_argument('--tendersoort', help='een of meer, komma-gescheiden (zie eisen.yaml)')
    a.add_argument('--omvang', default='', help='saas,hosting,beheer,advies,standaardsoftware')
    a.add_argument('--veldgroepen', default='', help='bijv. naam,email,bsn,gezondheid')
    a.add_argument('--datasoorten', default='', help='openbaar,persoonsgegevens,identificatienummer,bijzonder')
    a.add_argument('--applicaties', type=int)
    a.add_argument('--organisaties', type=int)
    a.add_argument('--titel', default='Eigen inkoop')
    a.add_argument('--uit', required=True, help='bestand .md of .docx')
    o = a.parse_args(argv)
    if o.casus:
        c = yaml.safe_load(open(os.path.join(HIER, 'casussen.yaml'), encoding='utf-8'))[o.casus]
    else:
        if o.niveau is None or not o.tendersoort:
            a.error('geef --casus, of --niveau en --tendersoort')
        lijst = lambda s: [x for x in s.split(',') if x]
        schaal = {k: v for k, v in (('applicaties', o.applicaties), ('organisaties', o.organisaties)) if v}
        c = {'titel': o.titel, 'bron': 'invoer op de opdrachtregel', 'niveau': o.niveau,
             'niveau_aanname': 'Opgegeven door de gebruiker.', 'tendersoort': lijst(o.tendersoort),
             'scope': {'omvang': lijst(o.omvang), 'schaal': schaal, 'veldgroepen': lijst(o.veldgroepen),
                       'datasoorten': lijst(o.datasoorten), 'voorwaarden': {}},
             'scope_uitleg': 'Zoals opgegeven.'}
    md, n_gekozen, n_af = M.markdown(c)
    schrijf(md, o.uit)
    print('%s: %d gekozen, %d afgevallen' % (o.uit, n_gekozen, n_af))


if __name__ == '__main__':
    main()
