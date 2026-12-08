import {
  serviceGuideContent,
  type ServiceGuideNeed,
  type ServiceGuideStage,
  type ServiceGuideZone,
} from '../content/service-guide';
import { buildWhatsAppUrl, type WhatsAppSource } from './whatsapp';

export interface ServiceGuideSelection {
  need: ServiceGuideNeed;
  zone: ServiceGuideZone;
  stage: ServiceGuideStage;
}

function findOptionLabel<T extends string>(
  options: readonly { value: T; label: string }[],
  value: T,
): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

export function getServiceGuideRecommendation(need: ServiceGuideNeed) {
  return serviceGuideContent.recommendations[need];
}

export function getServiceGuideNeed(slug: string) {
  return serviceGuideContent.needs.find(({ value }) =>
    serviceGuideContent.recommendations[value].slug === slug,
  )?.value;
}

export function getServiceGuideZone(slug: string) {
  const value = slug === 'ciudad' ? 'capital' : slug === 'lujan-de-cuyo' ? 'lujan' : slug;
  return serviceGuideContent.zones.find((option) => option.value === value)?.value;
}

export function budgetLinkAttributes(url: string, source: WhatsAppSource, need?: ServiceGuideNeed) {
  const fallback = new URL(url);
  const message = fallback.searchParams.get('text');
  if (message) fallback.searchParams.set('text', message.replaceAll(/__JM_SALUDO__\s*/g, ''));
  return {
    href: fallback.toString(),
    'data-budget-source': source,
    'data-budget-need': need,
  };
}

export function buildServiceGuideMessage(selection: ServiceGuideSelection): string {
  const recommendation = getServiceGuideRecommendation(selection.need);
  const needLabel = findOptionLabel(serviceGuideContent.needs, selection.need);
  const zoneLabel = findOptionLabel(serviceGuideContent.zones, selection.zone);
  const stageLabel = findOptionLabel(serviceGuideContent.stages, selection.stage);

  return [
    `Hola, quiero consultar por ${recommendation.messageSubject}.`,
    '',
    `Necesidad: ${needLabel}`,
    `Zona: ${zoneLabel}`,
    `Etapa: ${stageLabel}`,
    'Recorrido: orientador',
  ].join('\n');
}

export function buildServiceGuideWhatsAppUrl(
  phone: string,
  selection: ServiceGuideSelection,
  source: WhatsAppSource = 'orientador',
): string {
  return buildWhatsAppUrl(phone, buildServiceGuideMessage(selection), source);
}
