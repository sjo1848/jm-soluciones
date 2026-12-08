export type ServiceGuideNeed = 'obras' | 'tablero' | 'instalacion' | 'falla' | 'orientacion';
export type ServiceGuideZone =
  | 'capital'
  | 'godoy-cruz'
  | 'guaymallen'
  | 'las-heras'
  | 'lujan'
  | 'chacras-de-coria'
  | 'otra';
export type ServiceGuideStage =
  | 'por-comenzar'
  | 'en-ejecucion'
  | 'instalacion-existente'
  | 'urgencia'
  | 'asesoramiento';

export interface ServiceGuideOption<T extends string> {
  value: T;
  label: string;
  description?: string;
}

export interface ServiceGuideRecommendation {
  slug: string;
  title: string;
  summary: string;
  messageSubject: string;
}

export const serviceGuideContent = {
  title: '¿No sabés qué servicio necesitás?',
  description: 'Respondé tres preguntas para encontrar por dónde empezar.',
  openLabel: 'Usar el orientador',
  contactLabel: 'Consultar por WhatsApp',
  fallbackMessage: 'Hola, quisiera consultar por un trabajo eléctrico. Estoy en [zona].',
  needs: [
    {
      value: 'obras',
      label: 'Obra o refacción',
    },
    {
      value: 'tablero',
      label: 'Tablero eléctrico',
      description: 'Térmicas que saltan o recalentamiento.',
    },
    {
      value: 'instalacion',
      label: 'Instalación eléctrica',
    },
    {
      value: 'falla',
      label: 'Falla o cortocircuito',
      description: 'Cortes internos o protecciones que saltan.',
    },
    {
      value: 'orientacion',
      label: 'Todavía no sé',
    },
  ] satisfies ServiceGuideOption<ServiceGuideNeed>[],
  zones: [
    { value: 'capital', label: 'Ciudad de Mendoza' },
    { value: 'godoy-cruz', label: 'Godoy Cruz' },
    { value: 'guaymallen', label: 'Guaymallén' },
    { value: 'las-heras', label: 'Las Heras' },
    { value: 'lujan', label: 'Luján de Cuyo' },
    { value: 'chacras-de-coria', label: 'Chacras de Coria' },
    { value: 'otra', label: 'Otra zona', description: 'Consultá si podemos ir.' },
  ] satisfies ServiceGuideOption<ServiceGuideZone>[],
  stages: [
    {
      value: 'por-comenzar',
      label: 'Por empezar',
    },
    {
      value: 'en-ejecucion',
      label: 'En curso',
    },
    {
      value: 'instalacion-existente',
      label: 'Instalación existente',
    },
    {
      value: 'urgencia',
      label: 'Falla en curso',
    },
    {
      value: 'asesoramiento',
      label: 'Necesito orientación',
    },
  ] satisfies ServiceGuideOption<ServiceGuideStage>[],
  recommendations: {
    obras: {
      slug: 'electricidad-para-obras-y-refacciones-mendoza',
      title: 'Obras y refacciones',
      summary:
        'Instalaciones eléctricas para obras nuevas, ampliaciones y reformas.',
      messageSubject: 'electricidad para una obra o refacción',
    },
    tablero: {
      slug: 'reparacion-tableros-electricos-mendoza',
      title: 'Tableros eléctricos',
      summary:
        'Revisión y reparación de tableros, térmicas y disyuntores.',
      messageSubject: 'la revisión de un tablero eléctrico',
    },
    instalacion: {
      slug: 'instalaciones-electricas-domiciliarias-mendoza',
      title: 'Instalaciones eléctricas',
      summary:
        'Cableado, iluminación, tomas y circuitos para viviendas y comercios.',
      messageSubject: 'una instalación eléctrica',
    },
    falla: {
      slug: 'cortocircuitos-urgencias-electricas-mendoza',
      title: 'Fallas eléctricas',
      summary:
        'Revisamos cortes internos, cortocircuitos y otras fallas. Consultá disponibilidad.',
      messageSubject: 'una falla eléctrica',
    },
    orientacion: {
      slug: 'electricidad-para-obras-y-refacciones-mendoza',
      title: 'Orientación inicial',
      summary:
        'Contanos qué necesitás para definir qué trabajo corresponde.',
      messageSubject: 'orientación para un trabajo eléctrico',
    },
  } satisfies Record<ServiceGuideNeed, ServiceGuideRecommendation>,
} as const;
