export interface ServiceDetail {
  slug: string;
  title: string;
  heading: string;
  seoTitle: string;
  seoDescription: string;
  cardDescription: string;
  description: string;
  detailDescription?: string;
  whatsappMessage: string;
  features: string[];
  relatedGalleryImages: string[];
}

export interface GalleryItem {
  src: string;
  alt: string;
  caption: string;
}

export interface WorkGalleryCategory {
  id: string;
  title: string;
  images: GalleryItem[];
}

export interface TrustBadge {
  title: string;
  detail: string;
}

export interface ProofMetric {
  value: string;
  label: string;
  detail: string;
}

export interface LocalZone {
  slug: string;
  name: string;
  description: string;
}

export interface LandingContent {
  brand: {
    name: string;
    h1: string;
    descriptor: string;
    subtitle: string;
    locationLabel: string;
  };
  contact: {
    whatsapp: string;
    phoneLabel: string;
  };
  cta: {
    whatsappMessage: string;
    primaryLabel: string;
    mobileLabel: string;
  };
  hero: {
    servicesLinkLabel: string;
    whatsappLinkLabel: string;
  };
  serviceConditions: string[];
  trust: { experience: string; budget: string; photos: string };
  servicesDetails: ServiceDetail[];
  zones: string[];
  localZones: LocalZone[];
  galleryCategories: WorkGalleryCategory[];
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
}
