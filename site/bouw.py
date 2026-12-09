import re,sys,pathlib
r=pathlib.Path(__file__).parent
# js/tenderinvoer.js komt uit de yaml (enige bron); zonder yaml of PyYAML blijft het bestaande bestand staan.
import subprocess
if (r.parent/'contracten'/'regels'/'invoer-per-tendersoort.yaml').exists():
    subprocess.run([sys.executable,str(r/'tools'/'maak_tenderinvoer.py')],check=True)
if (r.parent/'seal-formule'/'seal-formule.yaml').exists():
    subprocess.run([sys.executable,str(r/'tools'/'maak_sealformule.py')],check=True)
if (r.parent/'onderzoek'/'tenders-ingedeeld.xlsx').exists():
    try:
        subprocess.run([sys.executable,'-I',str(r/'tools'/'maak_vergelijkbare_tenders.py')],check=True)
    except Exception as e:
        print('vergelijkbare tenders niet vernieuwd:',e)
h=(r/'index.html').read_text(encoding='utf-8')
h=h.replace('<link rel="stylesheet" href="stijl-extra.css">','')
h=h.replace('<link rel="stylesheet" href="stijl.css">','<style>\n'+(r/'stijl.css').read_text(encoding='utf-8')+'\n'+(r/'stijl-extra.css').read_text(encoding='utf-8')+'\n</style>')
def js(m):
    return '<script>\n'+(r/m.group(1)).read_text(encoding='utf-8').replace('</script','<\\/script')+'\n</script>'
h=re.sub(r'<script src="(js/[^"]+)"></script>',js,h)
assert 'stijl-extra.css' not in h.split('<style>')[0]
(r/'dist'/'index.html').write_text(h,encoding='utf-8')
print(len(h))
