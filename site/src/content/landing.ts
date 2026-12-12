import type { LandingContent } from './types';
import { isValidWhatsAppMessageOverride } from '../utils/whatsapp';

const businessName = import.meta.env.PUBLIC_BUSINESS_NAME ?? 'JM Soluciones Eléctricas';
const businessH1 = import.meta.env.PUBLIC_BUSINESS_H1 ?? 'Electricidad para viviendas, comercios y obras';
const descriptor = import.meta.env.PUBLIC_BUSINESS_DESCRIPTOR ?? 'Viviendas, comercios y obras';
const subtitle =
  import.meta.env.PUBLIC_BUSINESS_SUBTITLE ??
  'Instalaciones, reparaciones y refacciones eléctricas.';
const locationLabel =
  import.meta.env.PUBLIC_LOCATION_LABEL ?? 'Gran Mendoza';
const whatsapp = import.meta.env.PUBLIC_WHATSAPP ?? '5492613465718';
const phoneLabel = import.meta.env.PUBLIC_PHONE_LABEL ?? '+54 9 2613 46-5718';
const whatsappOverride = import.meta.env.PUBLIC_WHATSAPP_MESSAGE?.trim();
const whatsappMessage = isValidWhatsAppMessageOverride(whatsappOverride)
  ? whatsappOverride
  : 'Hola, quisiera consultar por un trabajo eléctrico.';
const seoTitle =
  import.meta.env.PUBLIC_SEO_TITLE ?? 'Electricista en Mendoza | JM Soluciones Eléctricas';
const seoDescription =
  import.meta.env.PUBLIC_SEO_DESCRIPTION ??
  'Electricista en Gran Mendoza para obras, ampliaciones y refacciones. Instalaciones eléctricas, tableros y reparaciones. Pedí presupuesto por WhatsApp.';
const seoKeywords =
  import.meta.env.PUBLIC_SEO_KEYWORDS ??
  'electricidad para obras y refacciones mendoza, instalaciones eléctricas mendoza, reparacion tableros electricos mendoza, cableado electrico mendoza, electricista en mendoza';

const safetyNotice = 'Si hay humo, fuego o peligro inmediato, alejate y contactá a emergencias. No esperes una respuesta por WhatsApp.';

export const landingContent: LandingContent = {
  brand: {
    name: businessName,
    h1: businessH1,
    descriptor,
    subtitle,
    locationLabel,
  },
  contact: {
    whatsapp,
    phoneLabel,
  },
  cta: {
    whatsappMessage,
    primaryLabel: 'Pedir presupuesto',
    mobileLabel: 'Pedir presupuesto',
  },
  hero: {
    servicesLinkLabel: 'Ver servicios',
    whatsappLinkLabel: 'Consultar por WhatsApp',
  },
  serviceConditions: [
    'Empezamos después de acordar y aprobar el presupuesto.',
    'Coordinamos visitas y plazos según la zona, la agenda y los materiales.',
  ],
  trust: {
    experience: '5 años de experiencia',
    budget: 'Presupuesto previo',
    photos: 'Trabajos reales',
  },
  servicesDetails: [
    {
      slug: 'electricidad-para-obras-y-refacciones-mendoza',
      title: 'Obras y refacciones',
      heading: 'Instalaciones eléctricas para obras y refacciones en Mendoza',
      seoTitle: 'Instalaciones eléctricas para obras y refacciones en Mendoza | JM Soluciones Eléctricas',
      seoDescription: 'Instalaciones eléctricas para obras nuevas, ampliaciones y refacciones en Mendoza. Tableros, cableado y circuitos. Pedí presupuesto por WhatsApp.',
      cardDescription: 'Instalaciones eléctricas para obras nuevas, ampliaciones y reformas.',
      description: 'Hacemos tableros, cableado y circuitos para obras nuevas, ampliaciones y reformas. Si el trabajo lo permite, coordinamos por etapas.',
      detailDescription: 'Hacemos tableros, cableado y circuitos para obras nuevas, ampliaciones y reformas. Si el trabajo lo permite, coordinamos por etapas. Si tenés planos o fotos de la obra, podés adjuntarlos por WhatsApp.',
      whatsappMessage: 'Hola, quisiera consultar por una obra o refacción.',
      features: [
        'Armado y ampliación de tableros',
        'Tendido de cableado e instalaciones trifásicas',
        'Tomas, iluminación y circuitos por sector',
        'Revisión de cargas y protecciones',
      ],
      relatedGalleryImages: ['construccion-seco-vista-general.jpeg', 'construccion-seco-aberturas-y-canalizacion.jpeg'],
    },
    {
      slug: 'reparacion-tableros-electricos-mendoza',
      title: 'Tableros eléctricos',
      heading: 'Reparación de tableros eléctricos en Mendoza',
      seoTitle: 'Reparación de tableros eléctricos en Mendoza | JM Soluciones Eléctricas',
      seoDescription: 'Revisión y reparación de tableros eléctricos, térmicas, disyuntores y circuitos en Mendoza. Consultá por WhatsApp.',
      cardDescription: 'Revisión y reparación de tableros, térmicas y disyuntores.',
      description: 'Si salta una térmica, el tablero se recalienta o falta identificar circuitos, revisamos qué pasa y te explicamos qué conviene reparar.',
      detailDescription: `Si salta una térmica, el tablero se recalienta o falta identificar circuitos, revisamos qué pasa y te explicamos qué conviene reparar. ${safetyNotice}`,
      whatsappMessage: 'Hola, quisiera consultar por un tablero eléctrico.',
      features: [
        'Reemplazo de térmicas y disyuntores',
        'Corrección de falsos contactos',
        'Identificación de circuitos y balanceo de cargas',
        'Medición y ajuste de protecciones',
      ],
      relatedGalleryImages: ['tablero-sectorizado-con-protecciones.jpeg'],
    },
    {
      slug: 'instalaciones-electricas-domiciliarias-mendoza',
      title: 'Instalaciones eléctricas',
      heading: 'Instalaciones eléctricas para viviendas y comercios en Mendoza',
      seoTitle: 'Instalaciones eléctricas para viviendas y comercios en Mendoza | JM Soluciones Eléctricas',
      seoDescription: 'Instalación de iluminación, tomacorrientes, cableado y circuitos para viviendas y comercios en Mendoza. Pedí presupuesto por WhatsApp.',
      cardDescription: 'Cableado, iluminación, tomas y circuitos para viviendas y comercios.',
      description: 'Instalamos tomas, llaves e iluminación, y ampliamos circuitos para equipos como hornos o aires acondicionados.',
      whatsappMessage: 'Hola, quisiera consultar por una instalación eléctrica.',
      features: [
        'Instalación de tomacorrientes, llaves e iluminación',
        'Líneas dedicadas para equipos de alto consumo',
        'Actualización de circuitos y renovación de cableado',
        'Verificación de puesta a tierra',
      ],
      relatedGalleryImages: ['obra-tradicional-ambiente-con-dicroicas.jpeg'],
    },
    {
      slug: 'cortocircuitos-urgencias-electricas-mendoza',
      title: 'Fallas eléctricas',
      heading: 'Fallas eléctricas y cortocircuitos en Mendoza',
      seoTitle: 'Fallas eléctricas y cortocircuitos en Mendoza | JM Soluciones Eléctricas',
      seoDescription: 'Diagnóstico y reparación de fallas eléctricas, cortes internos y cortocircuitos en Mendoza. Consultá disponibilidad por WhatsApp.',
      cardDescription: 'Revisamos cortes internos, cortocircuitos y otras fallas. Consultá disponibilidad.',
      description: 'Revisamos qué parte de la instalación está fallando y qué hace falta reparar. Consultá disponibilidad.',
      detailDescription: `Revisamos qué parte de la instalación está fallando y qué hace falta reparar. Consultá disponibilidad. ${safetyNotice}`,
      whatsappMessage: 'Hola, quisiera consultar por una falla eléctrica.',
      features: [
        'Detección y aislamiento de fallas por sector',
        'Reparación de cables y conexiones dañadas',
        'Revisión de protecciones que saltan o conexiones recalentadas',
        'Diagnóstico de falta de potencia y caídas de tensión; comprobación final de la instalación intervenida',
      ],
      relatedGalleryImages: ['obra-tradicional-apertura-de-caja-en-muro.jpeg', 'obra-tradicional-canalizacion-en-muro.jpeg'],
    },
  ],
  zones: ['Ciudad de Mendoza', 'Godoy Cruz', 'Guaymallén', 'Las Heras', 'Luján de Cuyo', 'Chacras de Coria'],
  localZones: [
    {
      slug: 'godoy-cruz',
      name: 'Godoy Cruz',
      description: 'Instalaciones, tableros y cableado en Godoy Cruz. Si el trabajo lo permite, coordinamos por sectores en viviendas y comercios.',
    },
    {
      slug: 'guaymallen',
      name: 'Guaymallén',
      description: 'Trabajos eléctricos para obras y refacciones en Guaymallén, desde cableado por circuitos hasta revisión de tableros.',
    },
    {
      slug: 'lujan-de-cuyo',
      name: 'Luján de Cuyo',
      description: 'Instalaciones eléctricas y tableros en Luján de Cuyo. Si el trabajo es en una finca o zona rural, consultanos por cobertura.',
    },
    {
      slug: 'las-heras',
      name: 'Las Heras',
      description: 'Revisamos fallas y circuitos eléctricos en viviendas, obras y refacciones de Las Heras.',
    },
    {
      slug: 'chacras-de-coria',
      name: 'Chacras de Coria',
      description: 'Instalaciones e iluminación en Chacras de Coria. Consultanos por rieles, luz lineal o revisión de tableros.',
    },
    {
      slug: 'ciudad',
      name: 'Ciudad de Mendoza',
      description: 'Electricidad para obras, ampliaciones y refacciones en la Ciudad de Mendoza. Contanos en qué barrio es el trabajo y en qué etapa está.',
    },
  ],
  galleryCategories: [
    {
      id: 'rieles-dicroicas',
      title: 'Iluminación',
      images: [
        {
          src: 'local-comercial-colgantes-y-rieles.jpg',
          alt: 'Iluminación terminada con colgantes, spots y rieles en local comercial',
          caption: 'Colgantes y rieles en un local',
        },
        {
          src: 'cielorraso-con-rieles-y-spots.jpg',
          alt: 'Rieles electrificados y spots instalados en cielorraso comercial',
          caption: 'Spots y rieles en cielorraso',
        },
        {
          src: 'iluminacion-lineal-curva-frontal.jpg',
          alt: 'Iluminación lineal curva instalada en interior comercial',
          caption: 'Iluminación lineal curva',
        },
        {
          src: 'iluminacion-lineal-curva-lateral.jpg',
          alt: 'Detalle lateral de iluminación lineal curva en obra terminada',
          caption: 'Detalle de iluminación lineal',
        },
        {
          src: 'obra-tradicional-ambiente-con-dicroicas.jpeg',
          alt: 'Ambiente de vivienda en obra avanzada con dicroicas empotradas',
          caption: 'Dicroicas empotradas en vivienda',
        },
      ],
    },
    {
      id: 'construccion-tradicional',
      title: 'Construcción tradicional',
      images: [
        {
          src: 'obra-tradicional-cableado-de-losa.jpeg',
          alt: 'Cableado de losa y salidas eléctricas en vivienda en obra tradicional',
          caption: 'Cableado en losa',
        },
        {
          src: 'obra-tradicional-cableado-general.jpeg',
          alt: 'Vista general de cableado de cielorraso en obra tradicional',
          caption: 'Cableado en cielorraso',
        },
        {
          src: 'obra-tradicional-instalacion-en-cielorraso-01.jpeg',
          alt: 'Instalación eléctrica en cielorraso durante etapa de obra tradicional',
          caption: 'Instalación en cielorraso de obra',
        },
        {
          src: 'obra-tradicional-canalizacion-en-muro.jpeg',
          alt: 'Canalización y preparación de muro para instalación eléctrica embutida',
          caption: 'Canalización en pared',
        },
        {
          src: 'obra-tradicional-salidas-electricas-en-bano.jpeg',
          alt: 'Salidas eléctricas preparadas en baño durante obra y revestimiento',
          caption: 'Salidas eléctricas en baño',
        },
      ],
    },
    {
      id: 'construccion-seco',
      title: 'Construcción en seco',
      images: [
        {
          src: 'construccion-seco-vista-general.jpeg',
          alt: 'Vista general de instalación eléctrica en obra de construcción en seco',
          caption: 'Instalación en obra en seco',
        },
        {
          src: 'construccion-seco-lineas-por-estructura.jpeg',
          alt: 'Distribución de líneas eléctricas sobre estructura metálica',
          caption: 'Cableado sobre estructura metálica',
        },
        {
          src: 'construccion-seco-recorrido-en-cielorraso.jpeg',
          alt: 'Recorrido eléctrico en cielorraso de obra en steel frame',
          caption: 'Canalización en cielorraso de steel frame',
        },
        {
          src: 'construccion-seco-aberturas-y-canalizacion.jpeg',
          alt: 'Canalización eléctrica en obra en seco con grandes aberturas',
          caption: 'Canalización junto a aberturas',
        },
        {
          src: 'construccion-seco-cielorraso-exterior.jpeg',
          alt: 'Instalación eléctrica en cielorraso exterior de estructura metálica',
          caption: 'Instalación en cielorraso exterior',
        },
      ],
    },
    {
      id: 'tableros-sectorizacion',
      title: 'Tableros y cajas',
      images: [
        {
          src: 'tablero-sectorizado-con-protecciones.jpeg',
          alt: 'Tablero eléctrico sectorizado con protecciones instaladas y cableado ordenado',
          caption: 'Tablero con protecciones',
        },
        {
          src: 'construccion-seco-caja-y-tabique.jpeg',
          alt: 'Caja eléctrica montada y sectorizada sobre tabique de construcción en seco',
          caption: 'Caja eléctrica en tabique',
        },
        {
          src: 'obra-tradicional-apertura-de-caja-en-muro.jpeg',
          alt: 'Apertura de caja eléctrica en muro de obra tradicional',
          caption: 'Apertura para caja eléctrica',
        },
        {
          src: 'obra-tradicional-trazado-de-caja-en-muro.jpeg',
          alt: 'Trazado de caja y punto eléctrico en muro para sectorización',
          caption: 'Trazado de caja en pared',
        },
        {
          src: 'obra-tradicional-marcado-de-caja-en-mamposteria.jpeg',
          alt: 'Marcado técnico de caja eléctrica en mampostería antes de intervenir',
          caption: 'Marcado de caja en mampostería',
        },
      ],
    },
    {
      id: 'exteriores-complementos',
      title: 'Exteriores',
      images: [
        {
          src: 'conexion-electrica-en-cubierta.jpeg',
          alt: 'Conexión eléctrica de equipo sobre cubierta',
          caption: 'Conexión de equipo en cubierta',
        },
        {
          src: 'luminaria-exterior-en-fachada.jpeg',
          alt: 'Instalación de luminaria exterior en fachada',
          caption: 'Luminaria exterior en fachada',
        },
        {
          src: 'ventiladores-de-techo-instalados.jpeg',
          alt: 'Ventiladores de techo instalados en ambiente residencial',
          caption: 'Ventiladores de techo',
        },
        {
          src: 'conexion-de-equipo-exterior.jpeg',
          alt: 'Conexión eléctrica de equipo exterior junto a tanque',
          caption: 'Conexión de equipo exterior',
        },
      ],
    },
  ],
  seo: {
    title: seoTitle,
    description: seoDescription,
    keywords: seoKeywords,
  },
};

export const editorialCopy = {
  services: 'Servicios eléctricos',
  serviceDetails: 'Ver detalles',
  coverage: 'Cobertura',
  serviceRegion: 'en Mendoza',
  zoneHeading: 'Electricista en',
  closePhoto: 'Cerrar imagen ampliada',
  photoCollection: 'Trabajos de JM',
  originalPhoto: 'Abrir original',
  serviceScope: 'Qué incluye',
  gallery: 'Nuestros trabajos',
  galleryAll: 'Ver todos',
  galleryShowMore: 'Ver más fotos',
  galleryShowLess: 'Ver menos fotos',
  zones: 'Trabajamos en Gran Mendoza',
  relatedZones: 'Otras zonas',
  guideHelp: 'No sé qué servicio necesito',
  coverageContactPrefix: 'Si estás en otra zona, consultanos por',
  whatsapp: 'WhatsApp',
  footerLocation: 'Gran Mendoza, Mendoza.',
  relight: 'Encender',
  lightGesture: 'Encender la firma de cobre de JM',
  previousPhoto: 'Foto anterior',
  nextPhoto: 'Foto siguiente',
  photoError: 'No se pudo cargar la foto. Volvé a intentarlo.',
  heroEmphasis: 'y obras',
  closingTitle: 'Contanos qué proyecto tenés en mente',
  conditions: 'Condiciones del servicio',
  phone: 'Teléfono',
  notFoundPageTitle: 'Página no encontrada | JM Soluciones Eléctricas',
  notFoundHome: 'Volver al inicio',
  notFoundContact: 'Consultar por WhatsApp',
  notFoundMessage: 'Hola, no encontré la página que buscaba en la web, ¿podrían ayudarme?',
  notFoundTitle: 'No encontramos esa página',
  notFoundDescription: 'Volvé al inicio o escribinos por WhatsApp.',
} as const;

export const coverageZones = landingContent.zones.map((name) =>
  landingContent.localZones.find((zone) => zone.name === name)!,
);

export const zoneWhatsAppMessage = (name: string) =>
  `Hola, quisiera consultar por un trabajo eléctrico en ${name}.`;

export const heroPhotos = [
  'local-comercial-colgantes-y-rieles.jpg',
  'construccion-seco-vista-general.jpeg',
  'tablero-sectorizado-con-protecciones.jpeg',
  'obra-tradicional-canalizacion-en-muro.jpeg',
] as const;
