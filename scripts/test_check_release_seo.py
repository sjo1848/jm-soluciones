import json
from collections import Counter
import unittest

from check_release_seo import ALIASES, CAMPAIGN, CITY, NOT_FOUND, PAGES, SERVICES, ZONES, Response, verify


ORIGIN = "https://example.test"
BASE = "http://127.0.0.1:18125"
CONTACT = "https://wa.me/5492610000000"
IMAGE = "/images/og.jpg"
NAMESPACE = "http://www.sitemaps.org/schemas/sitemap/0.9"


def fixture(http=False):
    pages = {}
    identity = ORIGIN + "/#negocio"
    business = {
        "@type": "Electrician", "@id": identity, "name": "Empresa de prueba", "url": ORIGIN + "/",
        "areaServed": list(ZONES.values()), "telephone": "+54 9 261 0000000",
        "contactPoint": [{"telephone": "+54 9 261 0000000", "url": CONTACT}],
        "hasOfferCatalog": {"itemListElement": [
            {"itemOffered": {"url": ORIGIN + service}} for service in SERVICES
        ]},
    }
    for index, path in enumerate(PAGES):
        url = ORIGIN + path
        graph = [business, {"@type": "WebPage", "@id": url, "url": url, "about": {"@id": identity}}]
        if path != "/":
            graph.extend([
                {"@type": "Service", "url": url, "provider": {"@id": identity},
                 "mainEntityOfPage": {"@id": url}, "offers": {"url": CONTACT + "?text=prueba"}},
                {"@type": "BreadcrumbList", "itemListElement": [
                    {"position": 1, "item": ORIGIN + "/"}, {"position": 2, "item": url},
                ]},
            ])
        data = json.dumps({"@context": "https://schema.org", "@graph": graph})
        title, description = f"Título {index}", f"Descripción {index}"
        html = f"""<html lang="es-AR"><head><title>{title}</title>
        <link rel="canonical" href="{url}">
        <meta name="description" content="{description}">
        <meta name="robots" content="index,follow">
        <meta property="og:url" content="{url}">
        <meta property="og:title" content="{title}">
        <meta property="og:description" content="{description}">
        <meta property="og:site_name" content="Empresa de prueba">
        <meta property="og:image" content="{ORIGIN}{IMAGE}">
        <meta property="og:image:alt" content="Imagen">
        <meta name="twitter:image" content="{ORIGIN}{IMAGE}">
        <meta name="twitter:image:alt" content="Imagen">
        <script type="application/ld+json">{data}</script></head>
        <body><h1>Encabezado {index}</h1><a href="{CITY}#referencia">Ciudad</a>
        <a href="{CONTACT}">WhatsApp</a><div id="referencia"></div></body></html>"""
        pages[path] = Response(200, html.encode())

    pages.update({
        "/404.html": Response(200, b'<meta name="robots" content="noindex,follow">'),
        NOT_FOUND: Response(404, b'<meta name="robots" content="noindex,follow">'),
        IMAGE: Response(200, b"\xff\xd8\xff"),
        "/_redirects": Response(200, "\n".join(f"{alias} {CITY} 301" for alias in ALIASES).encode()),
        "/robots.txt": Response(200, f"User-agent: *\nAllow: /\nSitemap: {ORIGIN}/sitemap-index.xml".encode()),
        "/sitemap-index.xml": Response(200, f'<sitemapindex xmlns="{NAMESPACE}"><sitemap><loc>{ORIGIN}/sitemap-0.xml</loc></sitemap></sitemapindex>'.encode()),
        "/sitemap-0.xml": Response(200, (f'<urlset xmlns="{NAMESPACE}">' +
            "".join(f"<url><loc>{ORIGIN}{path}</loc></url>" for path in PAGES) + "</urlset>").encode()),
    })
    if http:
        for alias in ALIASES:
            for query in ("", CAMPAIGN):
                pages[alias + query] = Response(301, location=BASE + CITY + query)
        for path in ("/", CITY):
            pages[path + CAMPAIGN] = pages[path]
    return pages


def check(pages, http=False):
    return verify(lambda path: pages.get(path, Response(404)), ORIGIN, BASE if http else None)


def change(pages, path, before, after):
    response = pages[path]
    body = response.body.decode()
    if before not in body:
        raise AssertionError(before)
    pages[path] = Response(response.status, body.replace(before, after, 1).encode(), response.location)


class ReleaseSeoTest(unittest.TestCase):
    def test_build_and_http(self):
        self.assertEqual(check(fixture()), ([], []))
        self.assertEqual(check(fixture(http=True), http=True), ([], []))

    def test_gate_rejects_regressions(self):
        cases = [
            ("canonical", "/", "</head>", '<link rel="canonical" href="/"></head>'),
            ("title", CITY, "<title>Título 5</title>", "<title>Título 0</title>"),
            ("description", "/", 'content="Descripción 0"', 'content=""'),
            ("H1", "/", "<h1>Encabezado 0</h1>", "<h1></h1>"),
            ("robots debe indicar", "/", "index,follow", "noindex,follow"),
            ("og:url", "/", f'property="og:url" content="{ORIGIN}/"', 'property="og:url" content="/"'),
            ("foto ajena", "/", "og.jpg", "og-main.jpg"),
            ("twitter:image", "/", 'name="twitter:image"', 'name="otra"'),
            ("descripción propia", "/", 'content="Imagen"', 'content="Título 0"'),
            ("asset OG", "/", "og.jpg", "inexistente.jpg"),
            ("JSON-LD inválido", "/", '{"@context"', 'INVALID{"@context"'),
            ("JSON-LD WebPage", "/", '"about": {"@id": "', '"about": {"@id": "incorrecto'),
            ("JSON-LD Service", CITY, '"provider": {"@id": "', '"provider": {"@id": "incorrecto'),
            ("breadcrumbs", CITY, '"position": 2', '"position": 3'),
            ("enlace interno roto", "/", "#referencia", "#perdido"),
            ("Sitemap:", "/sitemap-0.xml", "</urlset>", f"<url><loc>{ORIGIN}{ALIASES[0]}</loc></url></urlset>"),
            ("robots.txt debe anunciar", "/robots.txt", ORIGIN, "http://localhost"),
            ("404 debe tener noindex", "/404.html", "noindex", "index"),
            ("Alias ausente", "/_redirects", "301", "302"),
        ]
        for expected, path, before, after in cases:
            with self.subTest(expected=expected):
                pages = fixture()
                change(pages, path, before, after)
                self.assertIn(expected, "\n".join(check(pages)[0]))

    def test_http_rejects_soft_404_redirect_loop_and_lost_campaign(self):
        pages = fixture(http=True)
        pages[NOT_FOUND] = Response(200, pages[NOT_FOUND].body)
        pages[ALIASES[0]] = Response(301, location=BASE + ALIASES[0])
        pages[ALIASES[1] + CAMPAIGN] = Response(301, location=BASE + CITY)
        errors, _ = check(pages, http=True)
        self.assertEqual(Counter("404" if "esperado 404" in e else "301" for e in errors), {"404": 1, "301": 2})

    def test_long_description_is_only_a_warning(self):
        pages = fixture()
        change(pages, "/", 'content="Descripción 0"', 'content="' + 'A' * 161 + '"')
        change(pages, "/", 'content="Descripción 0"', 'content="' + 'A' * 161 + '"')
        errors, warnings = check(pages)
        self.assertFalse(errors)
        self.assertIn("posible truncamiento", warnings[0])


if __name__ == "__main__":
    unittest.main()
