import type { LandingContent, LocalZone, ServiceDetail } from '../content/types';

function buildServiceOffers(content: LandingContent, homeUrl: URL) {
  return content.servicesDetails.map((service) => ({
    '@type': 'Offer',
    itemOffered: {
      '@type': 'Service',
      name: service.title,
      url: new URL(`/servicios/${service.slug}/`, homeUrl).href,
      serviceType: service.features.join(', '),
    },
  }));
}

function buildLocalBusiness(content: LandingContent, homeUrl: URL) {
  // PUBLIC_STREET_ADDRESS se configura únicamente para un domicilio confirmado y publicable.
  const streetAddress = import.meta.env.PUBLIC_STREET_ADDRESS?.trim();
  const phone = content.contact.whatsapp.replace(/\D/g, '');

  return {
    '@type': 'Electrician',
    '@id': new URL('#negocio', homeUrl).href,
    name: content.brand.name,
    description: content.seo.description,
    slogan: content.brand.descriptor,
    areaServed: content.zones,
    telephone: content.contact.phoneLabel,
    url: homeUrl.href,
    ...(streetAddress && {
      address: {
        '@type': 'PostalAddress',
        streetAddress,
        addressRegion: 'Mendoza',
        addressLocality: import.meta.env.PUBLIC_ADDRESS_LOCALITY ?? 'Mendoza',
        addressCountry: import.meta.env.PUBLIC_ADDRESS_COUNTRY ?? 'AR',
      },
    }),
    contactPoint: [
      {
        '@type': 'ContactPoint',
        contactType: 'customer service',
        telephone: content.contact.phoneLabel,
        areaServed: content.zones,
        ...(phone && { url: `https://wa.me/${phone}` }),
      },
    ],
    hasOfferCatalog: {
      '@type': 'OfferCatalog',
      name: 'Servicios eléctricos para obras, refacciones y tableros',
      itemListElement: buildServiceOffers(content, homeUrl),
    },
  };
}

function buildPageGraph(content: LandingContent, pageUrl: URL, name: string, description: string) {
  const homeUrl = new URL('/', pageUrl);
  const business = buildLocalBusiness(content, homeUrl);
  const businessRef = { '@id': business['@id'] };
  const page = {
    '@type': 'WebPage',
    '@id': pageUrl.href,
    name,
    description,
    url: pageUrl.href,
    about: businessRef,
  };
  return { business, businessRef, homeUrl, page };
}

function buildBreadcrumb(homeUrl: URL, pageUrl: URL, name: string) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: homeUrl.href },
      { '@type': 'ListItem', position: 2, name, item: pageUrl.href },
    ],
  };
}

export function buildLandingPageSchema(content: LandingContent, pageUrl: URL) {
  const { business, page } = buildPageGraph(content, pageUrl, content.seo.title, content.seo.description);
  return { '@context': 'https://schema.org', '@graph': [business, page] };
}

export function buildLocalZonePageSchema(
  content: LandingContent,
  zone: LocalZone,
  pageUrl: URL,
  whatsappUrl: string,
) {
  const name = `Electricista en ${zone.name}`;
  const { business, businessRef, homeUrl, page } = buildPageGraph(content, pageUrl, name, zone.description);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      business,
      page,
      buildBreadcrumb(homeUrl, pageUrl, name),
      {
        '@type': 'Service',
        name,
        description: zone.description,
        areaServed: zone.name,
        url: pageUrl.href,
        serviceType: content.servicesDetails.map((service) => service.title).join(', '),
        provider: businessRef,
        hasOfferCatalog: {
          '@type': 'OfferCatalog',
          name: `Servicios eléctricos en ${zone.name}`,
          itemListElement: buildServiceOffers(content, homeUrl),
        },
        offers: { '@type': 'Offer', url: whatsappUrl },
        mainEntityOfPage: { '@id': page['@id'] },
      },
    ],
  };
}

export function buildServicePageSchema(
  content: LandingContent,
  service: ServiceDetail,
  pageUrl: URL,
  whatsappUrl: string,
) {
  const { business, businessRef, homeUrl, page } = buildPageGraph(content, pageUrl, service.seoTitle, service.seoDescription);

  return {
    '@context': 'https://schema.org',
    '@graph': [
      business,
      page,
      buildBreadcrumb(homeUrl, pageUrl, service.title),
      {
        '@type': 'Service',
        name: service.title,
        description: service.seoDescription,
        areaServed: content.zones,
        url: pageUrl.href,
        serviceType: service.features.join(', '),
        provider: businessRef,
        offers: { '@type': 'Offer', url: whatsappUrl },
        mainEntityOfPage: { '@id': page['@id'] },
      },
    ],
  };
}
