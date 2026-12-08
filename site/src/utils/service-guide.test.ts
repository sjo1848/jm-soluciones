import { describe, expect, it } from 'vitest';
import {
  budgetLinkAttributes,
  buildServiceGuideMessage,
  buildServiceGuideWhatsAppUrl,
  getServiceGuideRecommendation,
  getServiceGuideNeed,
  getServiceGuideZone,
  type ServiceGuideSelection,
} from './service-guide';

const selection: ServiceGuideSelection = {
  need: 'obras',
  zone: 'godoy-cruz',
  stage: 'en-ejecucion',
};

describe('service guide', () => {
  it('recomienda la pagina correspondiente a la necesidad', () => {
    expect(getServiceGuideRecommendation('tablero').slug).toBe(
      'reparacion-tableros-electricos-mendoza',
    );
    expect(getServiceGuideRecommendation('falla').slug).toBe(
      'cortocircuitos-urgencias-electricas-mendoza',
    );
  });

  it('mantiene una salida util cuando el usuario no conoce el servicio', () => {
    const recommendation = getServiceGuideRecommendation('orientacion');
    expect(recommendation.title).toBe('Orientación inicial');
    expect(recommendation.slug).toBe('electricidad-para-obras-y-refacciones-mendoza');
  });

  it('genera un mensaje con necesidad, zona y estado', () => {
    const message = buildServiceGuideMessage(selection);
    expect(message).toBe([
      'Hola, quisiera pedir un presupuesto.',
      '',
      'Necesidad: Obra o refacción',
      'Zona: Godoy Cruz',
      'Etapa: En curso',
      'Recorrido: orientador',
    ].join('\n'));
  });

  it('genera una URL de WhatsApp atribuida al orientador', () => {
    const url = decodeURIComponent(buildServiceGuideWhatsAppUrl('+54 9 2613 46-5718', selection));
    expect(url).toContain('https://wa.me/5492613465718?text=');
    expect(url).toContain('Origen web: orientador');
  });

  it('conserva el origen inicial y agrega una sola marca de recorrido', () => {
    const url = new URL(buildServiceGuideWhatsAppUrl('5492613465718', selection, 'servicio-detalle'));
    const message = url.searchParams.get('text') ?? '';
    expect(message.match(/^Origen web: .+$/gm)).toEqual(['Origen web: servicio-detalle']);
    expect(message.match(/^Recorrido: .+$/gm)).toEqual(['Recorrido: orientador']);
  });

  it('mapea las fichas sin modificar sus slugs', () => {
    expect(getServiceGuideNeed('reparacion-tableros-electricos-mendoza')).toBe('tablero');
    expect(getServiceGuideNeed('ruta-desconocida')).toBeUndefined();
    expect(getServiceGuideZone('capital')).toBe('capital');
    expect(getServiceGuideZone('ciudad')).toBe('capital');
    expect(getServiceGuideZone('lujan-de-cuyo')).toBe('lujan');
    expect(getServiceGuideZone('chacras-de-coria')).toBe('chacras-de-coria');
    expect(getServiceGuideZone('zona-desconocida')).toBeUndefined();
  });

  it('mantiene un fallback directo legible sin JavaScript', () => {
    const url = 'https://wa.me/5492613465718?text=Hola%2C%20presupuesto.%0AOrigen%20web%3A%20hero';
    const attrs = budgetLinkAttributes(url, 'hero');
    expect(attrs['data-budget-source']).toBe('hero');
    expect(new URL(attrs.href).searchParams.get('text')).toBe('Hola, presupuesto.\nOrigen web: hero');
  });
});
