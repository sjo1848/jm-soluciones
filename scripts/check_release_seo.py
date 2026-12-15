#!/usr/bin/env python3
"""Verifica SEO del build y, en modo HTTP, el comportamiento del hosting."""

import argparse
from collections import Counter, defaultdict
from dataclasses import dataclass
from html.parser import HTMLParser
import json
from pathlib import Path
import re
import subprocess
from urllib.parse import parse_qsl, unquote, urljoin, urlsplit
from xml.etree import ElementTree


SERVICES = tuple(f"/servicios/{slug}/" for slug in (
    "electricidad-para-obras-y-refacciones-mendoza",
    "reparacion-tableros-electricos-mendoza",
    "instalaciones-electricas-domiciliarias-mendoza",
    "cortocircuitos-urgencias-electricas-mendoza",
))
ZONES = dict(zip(
    (f"/zona/{slug}/" for slug in (
        "ciudad", "godoy-cruz", "guaymallen", "las-heras", "lujan-de-cuyo", "chacras-de-coria",
    )),
    ("Ciudad de Mendoza", "Godoy Cruz", "Guaymallén", "Las Heras", "Luján de Cuyo", "Chacras de Coria"),
    strict=True,
))
PAGES = ("/", *SERVICES, *ZONES)
ALIASES = ("/zona/capital/", "/zona/capital")
CITY = "/zona/ciudad/"
CAMPAIGN = "?theme=light&utm_source=control&utm_campaign=obra%20local"
NOT_FOUND = "/__jm_seo_404__/"


@dataclass(frozen=True)
class Response:
    status: int
    body: bytes = b""
    location: str = ""


class Page(HTMLParser):
    def __init__(self, html):
        super().__init__()
        self.meta = defaultdict(list)
        self.canonical = []
        self.title = []
        self.h1 = []
        self.data = []
        self.links = []
        self.ids = set()
        self.lang = ""
        self.capture = None
        self.feed(html)
        self.close()

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if attrs.get("id"):
            self.ids.add(attrs["id"])
        if tag == "html":
            self.lang = attrs.get("lang")
        if tag == "link" and "canonical" in (attrs.get("rel") or "").lower().split():
            self.canonical.append(attrs.get("href"))
        if tag == "meta":
            key = attrs.get("name") or attrs.get("property") or ""
            self.meta[key.lower()].append(attrs.get("content"))
        if tag == "a" and attrs.get("href"):
            self.links.append(attrs["href"])
        if tag == "title":
            self.capture = ("title", self.title)
        if tag == "h1":
            self.capture = ("h1", self.h1)
        if tag == "script" and attrs.get("type") == "application/ld+json":
            self.capture = ("script", self.data)
        if self.capture and self.capture[0] == tag:
            self.capture[1].append("")

    def handle_data(self, data):
        if self.capture:
            self.capture[1][-1] += data

    def handle_endtag(self, tag):
        if self.capture and self.capture[0] == tag:
            self.capture = None


def locations(xml, root_tag):
    root = ElementTree.fromstring(xml)
    if root.tag != f"{{http://www.sitemaps.org/schemas/sitemap/0.9}}{root_tag}":
        raise ValueError(f"XML inesperado. Se esperaba {root_tag}.")
    return [element.text for element in root.findall(".//{*}loc")]


def verify(read, origin, http_base=None):
    errors, warnings = [], []
    html = {}
    business_nodes = {}
    phones = set()
    main_phone = None
    business_id = origin + "/#negocio"

    def require(condition, message):
        if not condition:
            errors.append(message)

    def load(path, status=200):
        response = read(path)
        require(response.status == status, f"HTTP {path}: {response.status}, esperado {status}")
        return response.body

    def check_copy(values, label, path):
        require(len(values) == 1 and bool(values[0]), f"{path} {label}: debe aparecer una vez y tener contenido.")
        return values[0] if len(values) == 1 else ""

    unique_text = defaultdict(dict)
    for path in PAGES:
        canonical = origin + path
        page = Page(load(path).decode())
        html[path] = page
        for label, values in (("title", page.title), ("description", page.meta["description"]), ("H1", page.h1)):
            value = check_copy([" ".join((v or "").split()) for v in values], label, path)
            key = value.casefold()
            if key in unique_text[label]:
                require(False, f"{path} {label}: duplicado con {unique_text[label][key]}.")
            if value:
                unique_text[label][key] = path
            if (label == "title" and len(value) > 65) or (label == "description" and len(value) > 160):
                warnings.append(f"{path} {label}: posible truncamiento ({len(value)} caracteres).")
        require(page.lang == "es-AR", f"{path} lang incorrecto.")
        require(page.canonical == [canonical], f"{path} canonical incorrecto: {page.canonical}")
        require(page.meta["og:url"] == [canonical], f"{path} og:url incorrecto.")
        require(page.meta["robots"] == ["index,follow"], f"{path} robots debe indicar index,follow.")
        for label in ("og:title", "og:description", "og:image", "og:image:alt", "og:site_name"):
            check_copy(page.meta[label], label, path)
        for key in ("image", "image:alt"):
            require(page.meta["twitter:" + key] == page.meta["og:" + key],
                    f"{path} twitter:{key} debe coincidir con Open Graph.")
        require(page.meta["og:image:alt"] != page.title, f"{path} falta una descripción propia de la foto.")
        require(page.meta["og:title"] == page.title and page.meta["og:description"] == page.meta["description"],
                f"{path} metadatos Open Graph incoherentes con title/description.")

        try:
            graph, = [json.loads(doc) for doc in page.data]
            if graph["@context"] != "https://schema.org":
                raise ValueError("contexto")
            nodes = graph["@graph"]
            graph_nodes = defaultdict(list)
            for node in nodes:
                graph_nodes[node["@type"]].append(node)
            business, = graph_nodes["Electrician"]
            web_page, = graph_nodes["WebPage"]
            require(not graph_nodes["LocalBusiness"] and not graph_nodes["FAQPage"], f"{path} JSON-LD agrega entidades inesperadas.")
            require(web_page["url"] == web_page["@id"] == canonical and web_page["about"] == {"@id": business_id},
                    f"{path} JSON-LD WebPage tiene referencia o URL incorrecta.")
            business_nodes[path] = business
            site_name = business["name"]
            require(page.meta["og:site_name"] == [site_name] and business["@id"] == business_id
                    and business["url"] == origin + "/" and business["areaServed"] == list(ZONES.values()),
                    f"{path} JSON-LD identidad, cobertura u og:site_name incoherentes.")
            require(not any(business.get(key) for key in ("review", "aggregateRating", "openingHours", "openingHoursSpecification")),
                    f"{path} JSON-LD contiene datos comerciales sin verificar.")
            require(not any(url.rstrip("/") == origin or urlsplit(url).hostname == "wa.me" for url in business.get("sameAs", [])),
                    f"{path} JSON-LD sameAs contiene la propia web o WhatsApp.")
            require("address" not in business or bool(business["address"].get("streetAddress", "").strip()),
                    f"{path} JSON-LD dirección sin calle publicable.")
            contact, = business["contactPoint"]
            number = re.sub(r"\D", "", business["telephone"])
            require(re.fullmatch(r"[1-9]\d{7,14}", number) and contact["telephone"] == business["telephone"]
                    and contact["url"] == "https://wa.me/" + number, f"{path} JSON-LD teléfono y WhatsApp no coinciden.")
            catalog = business["hasOfferCatalog"]["itemListElement"]
            require(Counter(offer["itemOffered"]["url"] for offer in catalog) == Counter(origin + service for service in SERVICES),
                    f"{path} JSON-LD catálogo de servicios incorrecto.")
            if path != "/":
                service, = graph_nodes["Service"]
                crumbs, = graph_nodes["BreadcrumbList"]
                require(service["provider"] == {"@id": business_id} and service["url"] == canonical
                        and service["mainEntityOfPage"] == {"@id": canonical}, f"{path} JSON-LD Service tiene referencia o URL incorrecta.")
                require([(i["position"], i["item"]) for i in crumbs["itemListElement"]] == [(1, origin + "/"), (2, canonical)],
                        f"{path} JSON-LD breadcrumbs incorrectos.")
                require(urlsplit(service["offers"]["url"])._replace(query="", fragment="").geturl() == contact["url"],
                        f"{path} JSON-LD oferta tiene un enlace de WhatsApp incoherente.")
            main_phone = number if path == "/" else main_phone
        except (ValueError, TypeError, KeyError, AttributeError) as exc:
            errors.append(f"{path} JSON-LD inválido: {exc}")

    error_page = Page(load(NOT_FOUND if http_base else "/404.html", 404 if http_base else 200).decode())
    require(error_page.meta["robots"] == ["noindex,follow"] and not error_page.canonical,
            "404 debe tener noindex,follow y carecer de canonical.")
    html["/404.html"] = error_page
    require(all(node == business_nodes.get("/") for node in business_nodes.values()), "JSON-LD define identidades de negocio distintas.")

    checked_images = set()
    checked_links = {}
    for path, page in html.items():
        for href in page.links:
            link = urlsplit(urljoin(origin + path, href))
            if link.netloc == "wa.me":
                phones.add(link.path.lstrip("/"))
                require(link.scheme == "https" and re.fullmatch(r"/[1-9]\d{7,14}", link.path),
                        f"{path} enlace de WhatsApp inválido.")
            elif link.scheme == "tel":
                require(re.sub(r"\D", "", link.path) == main_phone, f"{path} enlace telefónico incoherente.")
            elif link.scheme in ("http", "https") and link.netloc == urlsplit(origin).netloc:
                target = html.get(link.path)
                if link.path.startswith("/_astro/") and not link.fragment:
                    if link.path not in checked_links:
                        checked_links[link.path] = read(link.path).status == 200
                    valid_target = checked_links[link.path]
                else:
                    valid_target = target is not None and (not link.fragment or unquote(link.fragment) in target.ids)
                require(valid_target, f"{path} enlace interno roto: {href}")
        if path == "/404.html":
            continue
        for raw_image in page.meta["og:image"]:
            image = urlsplit(raw_image or "")
            require(image.path != "/images/og-main.jpg", f"{path} foto ajena al catálogo de JM.")
            image_origin = f"{image.scheme}://{image.netloc}"
            require(image_origin == origin and not (image.query or image.fragment), f"{path} asset OG debe ser una URL absoluta local.")
            if image_origin == origin and image.path not in checked_images:
                checked_images.add(image.path)
                resource = load(image.path)
                valid = resource.startswith((b"\xff\xd8\xff", b"\x89PNG\r\n\x1a\n")) or (resource[:4] == b"RIFF" and resource[8:12] == b"WEBP")
                require(valid, f"{path} asset OG ausente o inválido: {image.path}")
    require(phones == {main_phone}, "Los enlaces de WhatsApp deben usar el teléfono público del negocio.")

    robots = load("/robots.txt").decode()
    require(re.findall(r"(?im)^Sitemap:\s*(\S+)\s*$", robots) == [origin + "/sitemap-index.xml"],
            "robots.txt debe anunciar el sitemap absoluto.")
    require(not any(path.startswith(blocked) for blocked in re.findall(r"(?im)^Disallow:[ \t]*(\S+)", robots)
                    for path in (*PAGES, *ALIASES)), "robots.txt bloquea destinos o el alias.")
    try:
        index = locations(load("/sitemap-index.xml"), "sitemapindex")
        if not index or any(not url or not re.fullmatch(re.escape(origin) + r"/sitemap-\d+\.xml", url) for url in index):
            raise ValueError("URLs inesperadas en el índice")
        urls = [item for url in index for item in locations(load(urlsplit(url).path), "urlset")]
        require(Counter(urls) == Counter(origin + path for path in PAGES),
                "Sitemap: se esperan exactamente las 11 canónicas, sin alias, duplicados ni 404.")
    except (ValueError, ElementTree.ParseError) as exc:
        errors.append(f"Sitemap inválido: {exc}")

    if http_base:
        for alias in ALIASES:
            for query in ("", CAMPAIGN):
                response = read(alias + query)
                target = urlsplit(urljoin(http_base + alias, response.location)) if response.location else None
                expected = urlsplit(http_base + CITY)
                require(response.status == 301 and target is not None and
                        target._replace(query="") == expected and
                        Counter(parse_qsl(target.query)) == Counter(parse_qsl(query.lstrip("?"))),
                        f"{alias}{query} debe devolver 301 a {CITY} conservando la campaña.")
        for path in ("/", CITY):
            campaign_page = Page(load(path + CAMPAIGN).decode())
            require(campaign_page.canonical == [origin + path] and campaign_page.meta["og:url"] == [origin + path],
                    f"{path} debe conservar canonical y og:url sin parámetros de tema o campaña.")
    else:
        redirects = load("/_redirects").decode().splitlines()
        rules = [line.split() for line in redirects if line.strip() and not line.lstrip().startswith("#")]
        require(rules == [[alias, CITY, "301"] for alias in ALIASES], "Alias ausente o incompatible en _redirects.")
        require(read(ALIASES[0]).status == 404, "El alias Capital sigue siendo una página estática.")

    return errors, warnings


def dist_reader(dist):
    def read(path):
        file = dist / path.lstrip("/")
        if path.endswith("/"):
            file /= "index.html"
        return Response(200, file.read_bytes()) if file.is_file() else Response(404)
    return read


def http_reader(base):
    def read(path):
        result = subprocess.run(
            ["curl", "--silent", "--show-error", "--max-time", "15",
             "--write-out", "\n%{http_code}\n%{redirect_url}\n", base + path],
            capture_output=True, check=True,
        )
        body, status, location, _ = result.stdout.rsplit(b"\n", 3)
        return Response(int(status), body, location.decode())
    return read


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("origin", help="Origen HTTPS canónico esperado")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--dist", type=Path, help="Directorio de build local")
    mode.add_argument("--base-url", help="Host HTTP de prueba para un build con el origen canónico esperado")
    args = parser.parse_args()
    origin = args.origin.rstrip("/")
    parsed = urlsplit(origin)
    if parsed.scheme != "https" or not parsed.netloc or parsed.path or parsed.query or parsed.fragment:
        parser.error("indicá el origen HTTPS sin ruta")
    base = (args.base_url or origin).rstrip("/")
    try:
        errors, warnings = verify(dist_reader(args.dist) if args.dist else http_reader(base), origin, None if args.dist else base)
    except (OSError, UnicodeError, subprocess.CalledProcessError) as exc:
        raise SystemExit(f"No se completó el gate SEO: {exc}") from exc
    for warning in warnings:
        print("AVISO", warning)
    if errors:
        raise SystemExit("\n".join(errors))
    print("OK SEO: 11 canónicas, metadatos, grafo, OG, enlaces, robots, sitemap, 404 y alias.")


if __name__ == "__main__":
    main()
