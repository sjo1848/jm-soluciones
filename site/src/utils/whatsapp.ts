export type WhatsAppSource =
  | 'hero'
  | 'encabezado'
  | 'servicios'
  | 'servicio-detalle'
  | 'orientador'
  | 'final'
  | 'flotante'
  | '404'
  | 'zona'
  | 'sin_dato';

const sourceLabelMap: Record<WhatsAppSource, string> = {
  hero: 'hero',
  encabezado: 'encabezado',
  servicios: 'servicios',
  'servicio-detalle': 'servicio-detalle',
  orientador: 'orientador',
  final: 'final',
  flotante: 'flotante',
  '404': '404',
  zona: 'zona',
  sin_dato: 'sin_dato',
};

export function isWhatsAppSource(source: string | undefined): source is WhatsAppSource {
  return source !== undefined && Object.hasOwn(sourceLabelMap, source);
}

export function isValidWhatsAppMessageOverride(message: string | undefined): message is string {
  return Boolean(message?.trim()) && !/__JM_SALUDO__|\[(?:zona|detalle)\]|^\s*(?:Origen web|Recorrido):/im.test(message ?? '');
}

export function buildWhatsAppUrl(
  phone: string,
  message: string,
  source?: WhatsAppSource,
): string {
  const cleanedPhone = phone.replace(/\D/g, '');
  const trimmedMessage = message.trim();
  const enrichedMessage =
    source && source !== 'sin_dato'
      ? `${trimmedMessage}\n\nOrigen web: ${sourceLabelMap[source]}`
      : trimmedMessage;
  const text = encodeURIComponent(enrichedMessage);
  return `https://wa.me/${cleanedPhone}?text=${text}`;
}
