"""Empaquetar la maqueta con contenido y fotos locales. Python 3 y Node 24."""
import base64, json, subprocess, tempfile
from pathlib import Path
here = Path(__file__).resolve().parent
root = here.parents[2]
src = root/'site/src'
def encode(f):
    return base64.b64encode(f.read_bytes()).decode()
with tempfile.TemporaryDirectory() as folder:
    util = (src/'utils/whatsapp.ts').as_uri()
    module = Path(folder)/'contenido.mts'
    module.write_text((src/'content/landing.ts').read_text().replace('import.meta.env', '{}').replace('../utils/whatsapp',util))
    code = f"""import {{landingContent as d,coverageZones}} from '{module.as_uri()}';
    import {{buildWhatsAppUrl}} from '{util}';
    console.log(JSON.stringify({{...d,coverageZones,wa:buildWhatsAppUrl.toString()}}))"""
    data = json.loads(subprocess.check_output(['node','--input-type=module','-e',code]))
photos = {}
for cat in data['galleryCategories']:
    for item in cat['images']:
        f = next((src/'assets/gallery').rglob(item['src']))
        key = f.stem
        photos[key] = dict(item,cat=cat['title'],src='data:image/jpeg;base64,'+encode(f))
assert len(photos)==24 and len(data['coverageZones'])==6 and len(data['servicesDetails'])==4
html=(here/'modelo.html').read_text()
for font in (here/'tipos').glob('*.ttf'):
    html=html.replace('@'+font.stem+'@', encode(font))
html=html.replace('@licencias@','\n'.join(f.read_text() for f in sorted((here/'tipos').glob('*.license'))))
html=html.replace('@datos@',json.dumps(data,ensure_ascii=False).replace('</','<\\/')).replace('@fotos@',json.dumps(photos)).replace('@wa@',data['wa'])
out=root/'output/identidad-jm'
out.mkdir(parents=True,exist_ok=True)
(out/'index.html').write_text(html)
