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
# js/kantoor-status.js komt uit Wetwacht. Met wetwacht/data wordt het opnieuw gegenereerd; zonder die data blijft een bestaand
# bestand staan (gegenereerd uit de demo) en anders komt er een leeg statusbestand.
if (r.parent/'wetwacht'/'data'/'voorstellen.json').exists():
    subprocess.run([sys.executable,'-m','wetwacht','sitestatus','--uit',str(r/'js'/'kantoor-status.js')],check=True,cwd=str(r.parent))
elif not (r/'js'/'kantoor-status.js').exists():
    (r/'js'/'kantoor-status.js').write_text("(function (root) {\n  var CS = root.CS = root.CS || {};\n  CS.kantoorStatus = { versie: 1, eisen: {}, terugkoppelingen: {} };\n})(typeof globalThis !== 'undefined' ? globalThis : this);\n",encoding='utf-8')
subprocess.run(['node',str(r/'tools'/'maak_bijlagen.mjs')],check=True,cwd=str(r.parent))
if (r.parent/'seal-formule'/'kd-per-soort.yaml').exists():
    subprocess.run([sys.executable,str(r/'tools'/'maak_matrix.py')],check=True)
def js(m):
    # Een ontbrekend scriptbestand (bijvoorbeeld js/eisen-status.js voor het is gemaakt) wordt overgeslagen; de site werkt dan zonder.
    if not (r/m.group(1)).exists():
        print('overgeslagen (bestaat niet):',m.group(1))
        return ''
    return '<script>\n'+(r/m.group(1)).read_text(encoding='utf-8').replace('</script','<\\/script')+'\n</script>'
# Eenvoudige site voor de ambtenaar (vier stappen en rapport): dist/ambtenaar.html
e=(r/'ambtenaar.html').read_text(encoding='utf-8')
e=e.replace('<link rel="stylesheet" href="eenvoudig.css">','<style>\n'+(r/'eenvoudig.css').read_text(encoding='utf-8')+'\n</style>')
e=re.sub(r'<script src="(js/[^"]+)"></script>',js,e)
(r/'dist'/'ambtenaar.html').write_text(e,encoding='utf-8')
print('ambtenaar.html',len(e))
h=(r/'index.html').read_text(encoding='utf-8')
h=h.replace('<link rel="stylesheet" href="stijl-extra.css">','')
h=h.replace('<link rel="stylesheet" href="stijl.css">','<style>\n'+(r/'stijl.css').read_text(encoding='utf-8')+'\n'+(r/'stijl-extra.css').read_text(encoding='utf-8')+'\n</style>')
def js(m):
    return '<script>\n'+(r/m.group(1)).read_text(encoding='utf-8').replace('</script','<\\/script')+'\n</script>'
h=re.sub(r'<script src="(js/[^"]+)"></script>',js,h)
assert 'stijl-extra.css' not in h.split('<style>')[0]
(r/'dist'/'index.html').write_text(h,encoding='utf-8')
print(len(h))
