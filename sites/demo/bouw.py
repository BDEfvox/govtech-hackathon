"""Bouwt dist/index.html als één los bestand: stylesheets, lettertypen (als data-URI) en scripts ingesloten."""
import base64,re,pathlib
r=pathlib.Path(__file__).parent
h=(r/'index.html').read_text(encoding='utf-8')
def font(m):
    return 'url("data:font/woff2;base64,'+base64.b64encode((r/m.group(1)).read_bytes()).decode('ascii')+'")'
def css(m):
    t=(r/m.group(1)).read_text(encoding='utf-8')
    t=re.sub(r'url\("(lettertypen/[^"]+\.woff2)"\)',font,t)
    return '<style>\n'+t.replace('</style','<\\/style')+'\n</style>'
h=re.sub(r'<link rel="stylesheet" href="([^"]+\.css)">',css,h)
def js(m):
    return '<script>\n'+(r/m.group(1)).read_text(encoding='utf-8').replace('</script','<\\/script')+'\n</script>'
h=re.sub(r'<script src="(js/[^"]+)"></script>',js,h)
assert '<link rel="stylesheet"' not in h
(r/'dist'/'index.html').write_text(h,encoding='utf-8')
print(len(h))
