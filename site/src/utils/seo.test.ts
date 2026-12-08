import { describe, expect, it, vi } from 'vitest';
import type { LandingContent, ServiceDetail } from '../content/types';
import {
  buildLandingPageSchema,
  buildLocalZonePageSchema,
  buildServicePageSchema,
} from './seo';

const service: ServiceDetail = {
  slug: 'electricidad-para-obras-y-refacciones-mendoza',
  title: 'Electricidad para Obras y Refacciones',
  heading: 'Instalaciones eléctricas en Mendoza',
  seoTitle: 'Instalaciones Electricas para Obras y Refacciones en Mendoza',
  seoDescription: 'Descripcion SEO del servicio.',
  description: 'Descripcion comercial del servicio.',
  whatsappMessage: 'Hola, quiero presupuesto de obra.',
  features: ['Montaje de tableros', 'Tendido de lineas'],
  relatedGalleryImages: ['construccion-seco-vista-general.jpeg'],
};

const content: LandingContent = {
  brand: {
    name: 'JM Soluciones Electricas',
    h1: 'Electricidad para Obras y Refacciones',
    descriptor: 'Viviendas • Locales • Obras',
    subtitle: 'Subtitle',
    locationLabel: 'Gran Mendoza',
  },
  contact: {
    whatsapp: '5492613465718',
    phoneLabel: '+54 9 2613 46-5718',
  },
  cta: {
    whatsappMessage: 'Hola, quiero presupuesto',
    primaryLabel: 'Coordinar',
    mobileLabel: 'Coordinar',
  },
  hero: {
    servicesLinkLabel: 'Ver servicios',
    whatsappLinkLabel: 'Consultar por WhatsApp',
  },
  serviceConditions: ['Condición'],
  trust: { experience: 'Experiencia', budget: 'Presupuesto', photos: 'Fotos' },
  servicesDetails: [service],
  zones: ['Capital', 'Godoy Cruz'],
  localZones: [
    {
      slug: 'godoy-cruz',
      name: 'Godoy Cruz',
      description: 'Instalaciones en Godoy Cruz.',
    },
  ],
  galleryCategories: [
    {
      id: 'rieles-dicroicas',
      title: 'Rieles',
      images: [{ src: 'foto.jpg', alt: 'Foto', caption: 'Trabajo' }],
    },
  ],
  seo: {
    title: 'Titulo',
    description: 'Descripcion',
    keywords: 'keywords',
  },
};

const pageUrl = new URL('http://localhost:4321/servicios/electricidad-para-obras-y-refacciones-mendoza/');
const whatsappUrl = 'https://wa.me/5492613465718?text=Hola';

type SchemaNode = Record<string, any>;

function findNode(schema: { '@graph': SchemaNode[] }, type: string): SchemaNode {
  const node = schema['@graph'].find((item) => item['@type'] === type);
  if (!node) throw new Error(`Nodo ${type} no encontrado en el schema`);
  return node;
}

describe('buildServicePageSchema', () => {
  it('incluye LocalBusiness, BreadcrumbList y Service', () => {
    const schema = buildServicePageSchema(content, service, pageUrl, whatsappUrl);
    const types = schema['@graph'].map((node) => node['@type']);

    expect(schema['@context']).toBe('https://schema.org');
    expect(types).toEqual(
      expect.arrayContaining(['LocalBusiness', 'BreadcrumbList', 'Service']),
    );
  });

  it('el BreadcrumbList apunta a inicio y al servicio', () => {
    const schema = buildServicePageSchema(content, service, pageUrl, whatsappUrl);
    const breadcrumb = findNode(schema, 'BreadcrumbList');
    const items = breadcrumb.itemListElement;

    expect(items).toHaveLength(2);
    expect(items[0].name).toBe('Inicio');
    expect(items[1].name).toBe(service.title);
    expect(items[1].item).toBe(pageUrl.toString());
  });

  it('el Service enlaza el offer al WhatsApp', () => {
    const schema = buildServicePageSchema(content, service, pageUrl, whatsappUrl);
    const serviceNode = findNode(schema, 'Service');

    expect(serviceNode.name).toBe(service.title);
    expect(serviceNode.offers.url).toBe(whatsappUrl);
  });
});

describe('buildLandingPageSchema', () => {
  it('omite valoraciones sin respaldo y conserva el catálogo', () => {
    const business = findNode(buildLandingPageSchema(content, pageUrl, whatsappUrl), 'LocalBusiness');

    expect(business).not.toHaveProperty('review');
    expect(business).not.toHaveProperty('aggregateRating');
    expect(business.hasOfferCatalog.itemListElement).toEqual([{
      '@type': 'Offer',
      itemOffered: {
        '@type': 'Service',
        name: service.title,
        serviceType: service.features.join(', '),
        url: pageUrl.toString(),
      },
    }]);
  });

  it('conserva los datos de localidad y omite el domicilio sin una calle confirmada', () => {
    vi.stubEnv('PUBLIC_STREET_ADDRESS', '');
    try {
      const business = findNode(buildLandingPageSchema(content, pageUrl, whatsappUrl), 'LocalBusiness');
      expect(business.address).toEqual({
        '@type': 'PostalAddress',
        addressLocality: 'Mendoza',
        addressRegion: 'Mendoza',
        addressCountry: 'AR',
      });
      vi.stubEnv('PUBLIC_STREET_ADDRESS', ' Calle de prueba 123 ');
      const withStreet = findNode(buildLandingPageSchema(content, pageUrl, whatsappUrl), 'LocalBusiness');
      expect(withStreet.address.streetAddress).toBe('Calle de prueba 123');
    } finally {
      vi.unstubAllEnvs();
    }
  });
});

describe('buildLocalZonePageSchema', () => {
  const zone = content.localZones[0];
  const zoneUrl = new URL('http://localhost:4321/zona/godoy-cruz/');

  it('incluye LocalBusiness, BreadcrumbList y Service', () => {
    const schema = buildLocalZonePageSchema(content, zone, zoneUrl, whatsappUrl);
    const types = schema['@graph'].map((node) => node['@type']);

    expect(types).toEqual(
      expect.arrayContaining(['LocalBusiness', 'BreadcrumbList', 'Service']),
    );
  });

  it('el Service usa el nombre y zona correctos', () => {
    const schema = buildLocalZonePageSchema(content, zone, zoneUrl, whatsappUrl);
    const serviceNode = findNode(schema, 'Service');

    expect(serviceNode.name).toBe(`Electricista en ${zone.name}`);
    expect(serviceNode.areaServed).toBe(zone.name);
    expect(serviceNode.offers.url).toBe(whatsappUrl);
  });

  it('el OfferCatalog lista los servicios del negocio', () => {
    const schema = buildLocalZonePageSchema(content, zone, zoneUrl, whatsappUrl);
    const serviceNode = findNode(schema, 'Service');

    expect(serviceNode.hasOfferCatalog.itemListElement).toHaveLength(
      content.servicesDetails.length,
    );
  });
});
