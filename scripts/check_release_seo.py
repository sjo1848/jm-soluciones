#!/usr/bin/env python3
"""Check the public canonical URL and sitemap in static files or over HTTP."""

import argparse
from html.parser import HTMLParser
from pathlib import Path
import re
import subprocess
from urllib.parse import urlsplit
from xml.etree import ElementTree


class CanonicalParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.canonicals = []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag == "link" and attrs.get("rel") == "canonical":
            self.canonicals.append(attrs.get("href"))


def locations(xml, root_tag):
    root = ElementTree.fromstring(xml)
    if root.tag != f"{{http://www.sitemaps.org/schemas/sitemap/0.9}}{root_tag}":
        raise ValueError(f"XML inesperado. Se esperaba {root_tag}.")
    return [element.text for element in root.findall(".//{*}loc")]


def verify(read, origin):
    failures = []
    for path in ("/", "/servicios/electricidad-para-obras-y-refacciones-mendoza/", "/zona/godoy-cruz/"):
        parser = CanonicalParser()
        parser.feed(read(path))
        if parser.canonicals != [origin + path]:
            failures.append(f"Canonical incorrecto para {path}: {parser.canonicals}")

    robots = read("/robots.txt")
    if re.findall(r"(?im)^Sitemap:\s*(\S+)\s*$", robots) != [origin + "/sitemap-index.xml"]:
        failures.append("robots.txt debe anunciar el sitemap absoluto de producción.")

    index = locations(read("/sitemap-index.xml"), "sitemapindex")
    if not index or any(not url or not re.fullmatch(re.escape(origin) + r"/sitemap-\d+\.xml", url) for url in index):
        failures.append(f"El índice de sitemap contiene URLs inesperadas: {index}")
    else:
        sitemap_paths = set()
        for url in index:
            sitemap_paths.update(locations(read(urlsplit(url).path), "urlset"))
        if not sitemap_paths or any(not url or not url.startswith(origin + "/") for url in sitemap_paths):
            failures.append("Los sitemaps deben contener URLs del origen de producción.")
        if origin + "/" not in sitemap_paths:
            failures.append("La portada debe figurar en el sitemap.")

    if failures:
        raise SystemExit("\n".join(failures))
    print("OK: canonical, robots.txt y sitemaps con la URL de producción.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("origin", help="Origen HTTPS público esperado")
    parser.add_argument("--dist", type=Path, help="Directorio de build local")
    args = parser.parse_args()
    origin = args.origin.rstrip("/")
    parsed = urlsplit(origin)
    if parsed.scheme != "https" or not parsed.netloc or parsed.path or parsed.query or parsed.fragment:
        parser.error("indicá el origen HTTPS sin ruta")

    def read(path):
        if args.dist:
            file = args.dist / path.lstrip("/")
            if path.endswith("/"):
                file /= "index.html"
            return file.read_text(encoding="utf-8")
        result = subprocess.run(
            ["curl", "--fail", "--silent", "--show-error", "--max-time", "15", origin + path],
            capture_output=True,
            text=True,
        )
        if result.returncode:
            raise SystemExit(f"No se pudo verificar {path}: {result.stderr.strip()}")
        return result.stdout

    verify(read, origin)


if __name__ == "__main__":
    main()
