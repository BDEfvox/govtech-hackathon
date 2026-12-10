# Maakt testbestanden voor test_lezer.js. Alle gegevenswaarden zijn nep ("GEHEIM-...").
import os, zipfile, shutil
from openpyxl import Workbook
from openpyxl.cell.rich_text import CellRichText, TextBlock
from openpyxl.cell.text import InlineFont

D = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fixtures')
shutil.rmtree(D, ignore_errors=True)
os.makedirs(D)
p = lambda n: os.path.join(D, n)

# 1. meerdere bladen, lege eerste rijen, rich text, dubbele namen, verborgen blad, 2000 rijen
wb = Workbook()
ws = wb.active; ws.title = 'Klanten'
ws.cell(3, 2, 'Burger & Service <nr>'); ws.cell(3, 4, 'Geboortedatum'); ws.cell(3, 5, 'Naam')
ws.cell(3, 6, CellRichText('E-mail', TextBlock(InlineFont(b=True), 'adres')))
ws.cell(3, 7, '  Naam  ')
for i in range(2000):
    ws.cell(4 + i, 2, 'GEHEIM-%d' % i); ws.cell(4 + i, 4, 'GEHEIM-datum-%d' % i); ws.cell(4 + i, 5, 'GEHEIM-naam-%d' % i)
ws2 = wb.create_sheet('Medewerkers'); ws2.append(['IBAN', 'Salaris', 'Afdeling'])
for i in range(2000): ws2.append(['GEHEIM-NL%d' % i, 5000 + i, 'GEHEIM-afd'])
ws3 = wb.create_sheet('Leeg')
ws4 = wb.create_sheet('Getallen'); ws4.append([1, 2, 3]); ws4.append([4, 5, 6])
ws5 = wb.create_sheet('Verborgen'); ws5.append(['Geheimkolom']); ws5.sheet_state = 'hidden'
wb.save(p('meerdere.xlsx'))

# 2. inline strings (write_only schrijft shared strings; dus handmatig herschrijven)
wb = Workbook(); ws = wb.active; ws.title = 'Inline'; ws.append(['Kenteken', 'Adres', 'Postcode']); ws.append(['GEHEIM-1', 'GEHEIM-2', 'GEHEIM-3'])
wb.save(p('_tmp.xlsx'))
zin = zipfile.ZipFile(p('_tmp.xlsx')); zuit = zipfile.ZipFile(p('inline.xlsx'), 'w', zipfile.ZIP_DEFLATED)
for it in zin.infolist():
    data = zin.read(it.filename)
    if it.filename == 'xl/worksheets/sheet1.xml':
        s = data.decode()
        s = s.replace('<c r="A1" t="s"><v>0</v></c>', '<c r="A1" t="inlineStr"><is><t>Kenteken</t></is></c>')
        s = s.replace('<c r="B1" t="s"><v>1</v></c>', '<c r="B1" t="inlineStr"><is><r><t>Ad</t></r><r><t>res</t></r><rPh><t>x</t></rPh></is></c>')
        s = s.replace('<c r="C1" t="s"><v>2</v></c>', '<c r="C1" t="str"><v>Postcode</v></c>')
        assert 'inlineStr' in s, s[:500]
        data = s.encode()
    zuit.writestr(it, data)
zuit.close(); zin.close(); os.remove(p('_tmp.xlsx'))

# 3. groot blad: veel rijen, om te bewijzen dat niet alles wordt uitgepakt
wb = Workbook(write_only=True); ws = wb.create_sheet('Groot')
ws.append(['BSN', 'Naam', 'Adres'])
for i in range(250000): ws.append(['GEHEIM-%d' % i, 'GEHEIM-naam', 'GEHEIM-straat %d' % i])
wb.save(p('groot.xlsx'))

# 4. csv-varianten
def w(n, b): open(p(n), 'wb').write(b)
w('puntkomma.csv', 'BSN;Naam;Adres\nGEHEIM-1;GEHEIM-2;GEHEIM-3\n'.encode('utf-8'))
w('komma.csv', b'bsn,naam,adres\nGEHEIM-1,GEHEIM-2,GEHEIM-3\n')
w('quotes.csv', 'Naam;"Adres; straat";"Kop met\nregeleinde";"Zeg ""hoi"""\nGEHEIM-1;a;b;c\n'.encode('utf-8'))
w('bom.csv', b'\xef\xbb\xbf' + 'Café;Straße\nGEHEIM;GEHEIM\n'.encode('utf-8'))
w('latin1.csv', 'Gemeente;Woonplaats;Café\nGEHEIM;GEHEIM;GEHEIM\n'.encode('cp1252'))
w('tab.csv', b'a\tb\tc\n1\t2\t3\n')
w('leeg-begin.csv', b'\n\n;;\nKolom1;Kolom2\nGEHEIM;GEHEIM\n')
w('getallen.csv', b'1;2;3\n4;5;6\n')
w('dubbel.csv', b'Naam;naam;Adres\nGEHEIM;GEHEIM;GEHEIM\n')
w('breed.csv', (','.join('k%d' % i for i in range(600)) + '\n' + ','.join(['GEHEIM'] * 600) + '\n').encode())
grote = 'Kop1;Kop2\n' + ''.join('GEHEIM-%d;GEHEIM\n' % i for i in range(20000))
w('grote.csv', grote.encode())
w('niet-leeg.csv', b'')

# 5. nep-xls, kapot, wachtwoord
w('oud.xls', b'\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1' + b'\0' * 100)
w('versleuteld.xlsx', b'\xd0\xcf\x11\xe0\xa1\xb1\x1a\xe1' + b'\0' * 100)
w('kapot.xlsx', b'PK\x03\x04 dit is geen zip, ' + b'x' * 200)
w('tekst.xlsx', b'hallo wereld, geen zip')
w('document.pdf', b'%PDF-1.4')
# ZIP met afgekapte data
d = open(p('meerdere.xlsx'), 'rb').read()
w('afgekapt.xlsx', d[:len(d) // 2])
print('klaar', sorted(os.listdir(D)))
