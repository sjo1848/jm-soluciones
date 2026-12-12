import contextlib
import io
import tempfile
import unittest
from pathlib import Path

from comparar import compare


class Comparacion(unittest.TestCase):
    def test_distingue_presentacion_de_perdida_funcional(self):
        html = ('<h1>JM</h1><link rel="canonical" href="https://ejemplo.test/">'
                '<a data-budget-source="hero" href="https://wa.me/123">Consultar</a>'
                '<a href="/zona/ciudad/">Ciudad</a>'
                '<script type="application/ld+json">{"name":"JM"}</script>')
        with tempfile.TemporaryDirectory() as tmp, contextlib.redirect_stdout(io.StringIO()):
            base, candidate = (Path(tmp)/n for n in ('base', 'candidate'))
            for folder in (base, candidate):
                folder.mkdir()
                for file in ('_redirects', 'robots.txt', 'sitemap-index.xml', 'sitemap-0.xml'):
                    (folder/file).write_text('igual')
            model = Path(tmp)/'modelo.html'
            model.write_text('<script>const html="<h1>JM</h1>"</script>')
            (base/'index.html').write_text(html)
            page = candidate/'index.html'
            page.write_text(html.replace('Consultar', 'Pedir presupuesto'))
            compare(base, candidate, model)
            for source, change, reason in (
                ('hero', 'final', 'budget'), ('123', '456', 'contacts'),
                ('/zona/ciudad/', '#zona', 'enlaces'), ('canonical', 'alternate', 'canonicals'),
                ('"JM"', '"Otro"', 'JSON-LD'), ('h1', 'div', 'H1'),
            ):
                with self.subTest(reason=reason), self.assertRaisesRegex(SystemExit, reason):
                    page.write_text(html.replace(source, change))
                    compare(base, candidate, model)
