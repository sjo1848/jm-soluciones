"""Auditoría estática de dos dist de Astro y del comparador independiente."""
import argparse
import gzip
import json
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlparse


class Document(HTMLParser):
    def __init__(self, path):
        super().__init__()
        self.raw = path.read_bytes()
        self.tags = []
        self.schemas = []
        self.in_schema = False
        self.feed(self.raw.decode())
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        self.tags.append((tag, attrs))
        if tag == 'script':
            self.in_schema = attrs.get('type') == 'application/ld+json'

    def handle_data(self, data):
        if self.in_schema:
            self.schemas.append(json.loads(data))

    def handle_endtag(self, tag):
        if tag == 'script':
            self.in_schema = False

    def select(self, tag):
        return [attrs for name, attrs in self.tags if name == tag]

    def links(self):
        return [a.get('href', '') for a in self.select('a')]

    def contacts(self):
        return Counter(u for u in self.links() if urlparse(u).hostname == 'wa.me')

    def canonicals(self):
        return [a['href'] for a in self.select('link') if a.get('rel') == 'canonical']

    def budget(self):
        return Counter((a['data-budget-source'], a.get('data-budget-need'))
                       for a in self.select('a') if 'data-budget-source' in a)

    def summary(self):
        return dict(html_bytes=len(self.raw), gzip_bytes=len(gzip.compress(self.raw, mtime=0)),
                    h1=len(self.select('h1')), canonical=len(self.canonicals()),
                    json_ld=len(self.schemas), whatsapp=sum(self.contacts().values()),
                    presupuestos=sum(self.budget().values()),
                    fotos=sum('data-gallery-item' in a for _, a in self.tags))


def audit(folder):
    docs = {str(p.relative_to(folder)): Document(p) for p in sorted(folder.rglob('*.html'))}
    home = docs['index.html']
    print(folder.name, home.summary())
    print('HTML', len(docs), 'canónicas', sum(len(d.canonicals()) for d in docs.values()),
          'CSS en disco', sum(p.stat().st_size for p in (folder/'_astro').glob('*.css')))
    return docs


def compare(base, candidate, model):
    old, new = audit(base), audit(candidate)
    print('Comparador', Document(model).summary())
    changes = []
    for name in sorted(old.keys() ^ new.keys()):
        changes.append(name + ' ruta')
    for name in sorted(old.keys() & new.keys()):
        a, b = old[name], new[name]
        for field in ('canonicals', 'contacts', 'budget'):
            if getattr(a, field)() != getattr(b, field)():
                changes.append(name + ' ' + field)
        if a.schemas != b.schemas:
            changes.append(name + ' JSON-LD')
        if len(a.select('h1')) != len(b.select('h1')):
            changes.append(name + ' H1')
        for prefix in ('/servicios/', '/zona/'):
            if {u for u in a.links() if u.startswith(prefix)} != {
                    u for u in b.links() if u.startswith(prefix)}:
                changes.append(name + ' enlaces ' + prefix)
    for name in ('_redirects', 'robots.txt', 'sitemap-index.xml', 'sitemap-0.xml'):
        if (base/name).read_bytes() != (candidate/name).read_bytes():
            changes.append(name)
    if changes:
        raise SystemExit('Revisar diferencias en ' + ', '.join(changes))
    print('Sin diferencias en los contratos estáticos comparados.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    for key in ('base', 'candidate', 'model'):
        parser.add_argument(key, type=Path)
    compare(**vars(parser.parse_args()))
