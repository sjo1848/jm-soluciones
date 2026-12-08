export interface ServiceCategory {
  title: string;
  items: string[];
  priority: 'high' | 'medium' | 'base';
}

export interface ServiceDetail {
  slug: string;
  title: string;
  heading: string;
  seoTitle: string;
  seoDescription: string;
  description: string;
  whatsappMessage: string;
  features: string[];
  relatedGalleryImages: string[];
}

export interface ProcessStep {
  step: string;
  title: string;
  description: string;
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

export interface FaqItem {
  question: string;
  answer: string;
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
    requestNote: string;
  };
  serviceConditions: string[];
  trust: { experience: string; budget: string; photos: string };
  processSteps: ProcessStep[];
  serviceCategories: ServiceCategory[];
  servicesDetails: ServiceDetail[];
  zones: string[];
  localZones: LocalZone[];
  zonesCoverageText: string;
  galleryCategories: WorkGalleryCategory[];
  faq: FaqItem[];
  footer: {
    addressReference: string;
  };
  seo: {
    title: string;
    description: string;
    keywords: string;
  };
}
