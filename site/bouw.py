import re,sys,pathlib
r=pathlib.Path(__file__).parent
h=(r/'index.html').read_text(encoding='utf-8')
h=h.replace('<link rel="stylesheet" href="stijl-extra.css">','')
h=h.replace('<link rel="stylesheet" href="stijl.css">','<style>\n'+(r/'stijl.css').read_text(encoding='utf-8')+'\n'+(r/'stijl-extra.css').read_text(encoding='utf-8')+'\n</style>')
def js(m):
    return '<script>\n'+(r/m.group(1)).read_text(encoding='utf-8').replace('</script','<\\/script')+'\n</script>'
h=re.sub(r'<script src="(js/[^"]+)"></script>',js,h)
assert 'stijl-extra.css' not in h.split('<style>')[0]
(r/'dist'/'index.html').write_text(h,encoding='utf-8')
print(len(h))
