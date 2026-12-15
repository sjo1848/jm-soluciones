export type ServiceGuideNeed = 'obras' | 'tablero' | 'instalacion' | 'falla' | 'orientacion';

export interface ServiceGuideOption {
  value: string;
  label: string;
}

interface Scope {
  heading: string;
  options: readonly ServiceGuideOption[];
  uncertain: string;
  field?: { label: string; messageLabel?: string; placeholder: string; limit: number };
}

export const serviceGuideContent = {
  needs: [
    { value: 'obras', label: 'Obra o refacción', slug: 'electricidad-para-obras-y-refacciones-mendoza' },
    { value: 'tablero', label: 'Tablero eléctrico', slug: 'reparacion-tableros-electricos-mendoza' },
    { value: 'instalacion', label: 'Instalación eléctrica', slug: 'instalaciones-electricas-domiciliarias-mendoza' },
    { value: 'falla', label: 'Falla o reparación', slug: 'cortocircuitos-urgencias-electricas-mendoza' },
    { value: 'orientacion', label: 'Necesito asesoramiento' },
  ] as const satisfies readonly (ServiceGuideOption & { value: ServiceGuideNeed; slug?: string })[],
  properties: [
    { value: 'casa', label: 'Casa' },
    { value: 'departamento', label: 'Departamento' },
    { value: 'comercio', label: 'Local comercial' },
    { value: 'oficina', label: 'Oficina' },
    { value: 'obra', label: 'Obra en construcción' },
    { value: 'otro', label: 'Otro' },
  ],
  scopes: {
    obras: {
      heading: '¿Qué alcance tiene la obra?',
      options: [
        { value: 'completa', label: 'Instalación completa' },
        { value: 'ampliacion', label: 'Ampliación' },
        { value: 'refaccion', label: 'Refacción' },
        { value: 'sectores', label: 'Trabajo por sectores' },
        { value: 'indefinido', label: 'Todavía no está definido' },
      ],
      uncertain: 'indefinido',
      field: { label: 'Superficie aproximada (m²)', placeholder: 'Ej.: 120', limit: 40 },
    },
    tablero: {
      heading: '¿Qué necesitás hacer en el tablero?',
      options: [
        { value: 'nuevo', label: 'Instalar uno nuevo' },
        { value: 'ampliar', label: 'Ampliar el existente' },
        { value: 'protecciones', label: 'Cambiar térmicas o disyuntores' },
        { value: 'falla', label: 'Revisar una falla' },
        { value: 'inseguro', label: 'No estoy seguro' },
      ],
      uncertain: 'inseguro',
      field: { label: 'Cantidad aproximada de circuitos', placeholder: 'Ej.: 6', limit: 40 },
    },
    instalacion: {
      heading: '¿Qué necesitás instalar?',
      options: [
        { value: 'iluminacion', label: 'Iluminación' },
        { value: 'tomas', label: 'Tomacorrientes y llaves' },
        { value: 'cableado', label: 'Cableado' },
        { value: 'equipos', label: 'Circuitos para equipos' },
        { value: 'renovacion', label: 'Renovación de instalación' },
        { value: 'otro', label: 'Otro' },
        { value: 'no-se', label: 'Todavía no sé' },
      ],
      uncertain: 'no-se',
      field: { label: 'Cantidad de puntos o ambientes', placeholder: 'Ej.: 4 ambientes', limit: 80 },
    },
    falla: {
      heading: '¿Qué problema estás teniendo?',
      options: [
        { value: 'termicas', label: 'Saltan las térmicas' },
        { value: 'cortes', label: 'Cortes de electricidad' },
        { value: 'iluminacion', label: 'Problemas de iluminación' },
        { value: 'enchufes', label: 'Enchufes que no funcionan' },
        { value: 'recalentamiento', label: 'Olor a quemado o recalentamiento' },
        { value: 'otro', label: 'Otro' },
        { value: 'no-se', label: 'Todavía no sé' },
      ],
      uncertain: 'no-se',
      field: {
        label: '¿Desde cuándo ocurre y qué sectores afecta?',
        messageLabel: 'Desde cuándo ocurre y qué sectores afecta',
        placeholder: 'Ej.: Desde ayer, en la cocina', limit: 120,
      },
    },
    orientacion: {
      heading: '¿Sobre qué necesitás asesoramiento?',
      options: [
        { value: 'planificar', label: 'Planificar una instalación' },
        { value: 'revisar', label: 'Revisar una instalación existente' },
        { value: 'alcance', label: 'Definir el alcance de un trabajo' },
        { value: 'otro', label: 'Otro' },
        { value: 'no-se', label: 'Todavía no sé' },
      ],
      uncertain: 'no-se',
    },
  } satisfies Record<ServiceGuideNeed, Scope> as Record<ServiceGuideNeed, Scope>,
  stages: [
    { value: 'planificacion', label: 'En planificación' },
    { value: 'ejecucion', label: 'En ejecución' },
    { value: 'terminacion', label: 'En terminación' },
    { value: 'no-se', label: 'Todavía no sé' },
  ],
  zones: [
    { value: 'capital', label: 'Ciudad de Mendoza' },
    { value: 'godoy-cruz', label: 'Godoy Cruz' },
    { value: 'guaymallen', label: 'Guaymallén' },
    { value: 'las-heras', label: 'Las Heras' },
    { value: 'lujan', label: 'Luján de Cuyo' },
    { value: 'chacras-de-coria', label: 'Chacras de Coria' },
    { value: 'otra', label: 'Otra zona' },
  ] as const,
  terms: [
    { value: 'pronto', label: 'Lo antes posible' },
    { value: 'semana', label: 'Esta semana' },
    { value: 'proximas', label: 'Durante las próximas semanas' },
    { value: 'coordinar', label: 'Fecha a coordinar' },
    { value: 'averiguando', label: 'Solo estoy averiguando' },
  ],
  headings: [
    '¿Qué trabajo necesitás hacer?',
    '¿En qué tipo de inmueble?',
    '',
    '¿En qué zona es el trabajo?',
    '¿Para cuándo necesitás el trabajo?',
    'Tu consulta está lista',
  ],
  review: ['Trabajo', 'Inmueble', 'Alcance', 'Ubicación', 'Plazo'],
  introHelp: 'Revisá tu consulta antes de enviarla por WhatsApp. Solo empezamos el trabajo con tu aprobación del presupuesto.',
  scopeHelp: 'Elegí una o más opciones.',
  optionalDetails: 'Agregar detalles (opcional)',
  details: {
    label: 'Contanos un poco más',
    placeholder: 'Describí brevemente el trabajo que necesitás…',
    help: 'No hace falta que conozcas detalles técnicos.',
    limit: 500,
  },
  locality: {
    label: 'Barrio o localidad (opcional)',
    otherLabel: '¿En qué localidad?',
    placeholder: 'Ej.: Carrodilla',
    otherHelp: 'Si todavía no lo sabés, podés dejarlo vacío.',
    limit: 80,
  },
  safety: 'No manipules la instalación. Si hay humo, fuego o peligro inmediato, alejate y contactá a emergencias. No esperes una respuesta por WhatsApp.',
  termHelp: 'Coordinamos la disponibilidad cuando recibimos tu consulta.',
  visitLabel: 'Agregar esta pregunta al mensaje',
  visitQuestion: '¿Hace falta una visita? Si es así, ¿cuánto cuesta?',
  resultNote: 'Podés agregar fotos o planos en WhatsApp.',
} as const;

export type ServiceGuideZone = typeof serviceGuideContent.zones[number]['value'];
