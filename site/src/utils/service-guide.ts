import {
  serviceGuideContent as content,
  type ServiceGuideNeed,
  type ServiceGuideOption,
} from '../content/service-guide';
import { buildWhatsAppUrl, isWhatsAppSource, type WhatsAppSource } from './whatsapp';

export interface ServiceGuideSelection {
  need?: string;
  property?: string;
  scope: string[];
  stage?: string;
  additional?: string;
  details?: string;
  zone?: string;
  locality?: string;
  term?: string;
  askVisit?: boolean;
}

export function optionLabel(options: readonly ServiceGuideOption[], value?: string) {
  return options.find((option) => option.value === value)?.label;
}

export function isServiceGuideNeed(value?: string): value is ServiceGuideNeed {
  return content.needs.some((option) => option.value === value);
}

export function getServiceGuideNeed(slug: string) {
  return content.needs.find((option) => 'slug' in option && option.slug === slug)?.value;
}

export function getServiceGuideZone(slug: string) {
  const value = slug === 'ciudad' ? 'capital' : slug === 'lujan-de-cuyo' ? 'lujan' : slug;
  return content.zones.find((option) => option.value === value)?.value;
}

// A same-site zone page can suggest a location, never bypass its confirmation.
export function zoneFromReferral(referrer: string, origin: string) {
  if (!referrer.startsWith(origin + '/zona/')) return undefined;
  const url = new URL(referrer);
  if (url.origin !== origin) return undefined;
  const slug = /^\/zona\/([a-z-]+)\/?$/.exec(url.pathname)?.[1];
  return slug && slug !== 'otra' ? getServiceGuideZone(slug) : undefined;
}

export function budgetLinkAttributes(url: string, source: WhatsAppSource, need?: ServiceGuideNeed) {
  return { href: url, 'data-budget-source': source, 'data-budget-need': need };
}

export function changeGuideNeed(selection: ServiceGuideSelection, need: ServiceGuideNeed): ServiceGuideSelection {
  if (selection.need === need) return selection;
  return { ...selection, need, scope: [], stage: undefined, additional: undefined, details: undefined };
}

export function changeGuideZone(selection: ServiceGuideSelection, zone: string): ServiceGuideSelection {
  return selection.zone === zone ? selection : { ...selection, zone, locality: undefined };
}

export function toggleGuideScope(need: ServiceGuideNeed, current: string[], value: string): string[] {
  const { uncertain, options } = content.scopes[need];
  if (!optionLabel(options, value)) return current;
  if (current.includes(value)) return current.filter((item) => item !== value);
  return value === uncertain ? [value] : [...current.filter((item) => item !== uncertain), value];
}

export function limitGuideText(value: string, limit: number) {
  return Array.from(value).slice(0, limit).join('');
}

function normalize(value: string | undefined, limit: number) {
  const clean = value?.replace(/\p{Cs}/gu, '�').replace(/[\p{Cc}\s\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]+/gu, ' ').trim() ?? '';
  return limitGuideText(clean, limit).trimEnd();
}

export function getGuideScopeLabels(selection: ServiceGuideSelection) {
  if (!isServiceGuideNeed(selection.need)) return undefined;
  const { options, uncertain } = content.scopes[selection.need];
  const selected = new Set(selection.scope);
  const labels = options.filter(({ value }) => selected.has(value)).map(({ label }) => label);
  if (!labels.length || labels.length !== selected.size || (labels.length > 1 && selected.has(uncertain))) return undefined;
  return labels;
}

export function summarizeGuide(selection: ServiceGuideSelection) {
  if (!isServiceGuideNeed(selection.need)) return undefined;
  const work = optionLabel(content.needs, selection.need);
  const property = optionLabel(content.properties, selection.property);
  const scope = getGuideScopeLabels(selection);
  const zone = optionLabel(content.zones, selection.zone);
  const term = optionLabel(content.terms, selection.term);
  const stage = selection.need === 'obras' ? optionLabel(content.stages, selection.stage) : undefined;
  if (!work || !property || !scope || !zone || !term || (selection.stage && !stage)) return undefined;

  const { field } = content.scopes[selection.need];
  const additional = field ? normalize(selection.additional, field.limit) : '';
  const locality = normalize(selection.locality, content.locality.limit);
  return {
    work, property, scope: scope.join(', '), stage, term,
    additional: field && additional ? { label: field.messageLabel ?? field.label, value: additional } : undefined,
    location: [zone, locality].filter(Boolean).join(', '),
    details: normalize(selection.details, content.details.limit),
  };
}

export function buildServiceGuideMessage(selection: ServiceGuideSelection): string | undefined {
  const summary = summarizeGuide(selection);
  if (!summary) return undefined;
  return [
    'Hola, quisiera pedir un presupuesto para un trabajo eléctrico.',
    '',
    `Trabajo: ${summary.work}`,
    `Inmueble: ${summary.property}`,
    `Alcance: ${summary.scope}`,
    ...(summary.stage ? [`Etapa: ${summary.stage}`] : []),
    ...(summary.additional ? [`${summary.additional.label}: ${summary.additional.value}`] : []),
    `Ubicación: ${summary.location}`,
    `Plazo: ${summary.term}`,
    ...(summary.details ? [`Detalles: ${summary.details}`] : []),
    ...(selection.askVisit ? [content.visitQuestion] : []),
    'Recorrido: orientador',
  ].join('\n');
}

export function buildServiceGuideWhatsAppUrl(
  phone: string,
  selection: ServiceGuideSelection,
  source: WhatsAppSource = 'orientador',
): string | undefined {
  const message = buildServiceGuideMessage(selection);
  return message && isWhatsAppSource(source) && source !== 'sin_dato' ? buildWhatsAppUrl(phone, message, source) : undefined;
}
