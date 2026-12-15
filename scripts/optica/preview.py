"""Assemble an isolated optical study on an existing Cobre preview build."""
import shutil
import sys
from pathlib import Path

base = Path(__file__).resolve().parent
out = Path(sys.argv[1]).resolve()
source = Path(sys.argv[2]).resolve()
html = (source / "index.html").read_text()
assert source != out and 'https://cobre-pr28.jm-soluciones.pages.dev/' in html
start = html.index('<div class="conductor" data-conductor')
end = html.index('</script>', start) + len('</script>')
assert 'data-conductor' in html[html.index('<script', start):end]
shutil.copytree(source, out)
assets = out / 'optica'
assets.mkdir(exist_ok=True)
for pattern in ['*.js', '*.css', '*.webp']:
    for file in base.glob(pattern):
        shutil.copy(file, assets)
(out / '_headers').write_text('/*\n  X-Robots-Tag: noindex, nofollow\n')
names = ['Pliegue', 'Filamento', 'Relieve', 'Campo', 'Arco']
for name in names:
    links = ''.join(f'<a href="/{n.lower()}/" {"aria-current=page" if n == name else ""}>{n}</a>' for n in names)
    front = f"""
        <picture>
          <source media="(orientation:portrait)" srcset="/optica/{name.lower()}-front-vertical.webp">
          <img class="foreground" src="/optica/{name.lower()}-front.webp" alt="">
        </picture><div class="exposure"></div>"""
    art = f"""
    <div id="optica" data-art="{name.lower()}">
      <div class="instrument">
        <picture>
          <source media="(orientation:portrait)" srcset="/optica/{name.lower()}-vertical.webp">
          <img src="/optica/{name.lower()}.webp" alt="">
        </picture>
        {front}

        <button type="button" hidden class="surface" aria-label="Animar {name}. Arrastrá o usá las flechas para explorar la luz"></button>
      </div>
      <nav aria-label="Estudios de luz">{links}
        <button hidden type="button" class="play" aria-label="Reproducir animación">
          <svg width="16" height="16" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path d="M5 3L17 10 5 17Z"/><path d="M5 3H8V17H5ZM12 3H15V17H12Z"/>
          </svg>
        </button>
      </nav>
      <a class="works" href="#trabajos">Ver trabajos</a>
    </div><script type="module" src="/optica/light.js"></script>"""
    page = (html[:start] + art + html[end:]).replace('</head>', '<link rel="stylesheet" href="/optica/light.css"></head>')
    folder = out / name.lower()
    folder.mkdir(exist_ok=True)
    (folder / 'index.html').write_text(page)
    if name == 'Campo':
        (out / 'index.html').write_text(page)
