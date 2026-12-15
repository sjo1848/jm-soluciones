import { describe, expect, it } from 'vitest';
import { serviceGuideContent as content, type ServiceGuideNeed } from '../content/service-guide';
import {
  budgetLinkAttributes, buildServiceGuideMessage, buildServiceGuideWhatsAppUrl, changeGuideNeed,
  changeGuideZone, getServiceGuideNeed, getServiceGuideZone, zoneFromReferral, summarizeGuide, toggleGuideScope,
  type ServiceGuideSelection,
} from './service-guide';
import { buildWhatsAppUrl } from './whatsapp';

const phone = '5492610000000';
const selection: ServiceGuideSelection = {
  need: 'obras', property: 'casa', scope: ['sectores', 'ampliacion'], stage: 'ejecucion',
  additional: '120', zone: 'godoy-cruz', locality: 'Centro', term: 'semana', details: 'Patio y cocina',
};

describe('asistente de presupuesto', () => {
  it('genera el mensaje literal y ordenado según el catálogo', () => {
    expect(buildServiceGuideMessage(selection)).toBe([
      'Hola, quisiera pedir un presupuesto para un trabajo eléctrico.', '',
      'Trabajo: Obra o refacción', 'Inmueble: Casa', 'Alcance: Ampliación, Trabajo por sectores',
      'Etapa: En ejecución', 'Superficie aproximada (m²): 120', 'Ubicación: Godoy Cruz, Centro',
      'Plazo: Esta semana', 'Detalles: Patio y cocina', 'Recorrido: orientador',
    ].join('\n'));
  });

  it.each([
    ['obras', 'Obra o refacción', 'completa', 'Instalación completa', 'Superficie aproximada (m²)'],
    ['tablero', 'Tablero eléctrico', 'nuevo', 'Instalar uno nuevo', 'Cantidad aproximada de circuitos'],
    ['instalacion', 'Instalación eléctrica', 'equipos', 'Circuitos para equipos', 'Cantidad de puntos o ambientes'],
    ['falla', 'Falla o reparación', 'termicas', 'Saltan las térmicas', 'Desde cuándo ocurre y qué sectores afecta'],
    ['orientacion', 'Necesito asesoramiento', 'planificar', 'Planificar una instalación', ''],
  ] as const)('valida la rama %s y omite campos ajenos', (need, label, scope, option, field) => {
    const input = { ...selection, need, scope: [scope], stage: undefined, details: '\r\n', zone: 'otra', locality: '' };
    const message = buildServiceGuideMessage(input);
    expect(message).toContain(`Trabajo: ${label}\n`);
    expect(message).toContain(`Alcance: ${option}\n`);
    expect(message).toContain('Ubicación: Otra zona\n');
    expect(message).not.toMatch(/Etapa:|Detalles:|undefined|\[.*?\]/);
    if (field) expect(message).toContain(`${field}: 120\n`);
    else expect(message).not.toContain(': 120');
  });

  it.each(Object.keys(content.scopes) as ServiceGuideNeed[])('valida IDs, catálogo completo y exclusividad de %s', (need) => {
    const { options, uncertain } = content.scopes[need];
    const concrete = options.filter(({ value }) => value !== uncertain);
    expect(new Set(options.map(({ value }) => value)).size).toBe(options.length);
    for (const option of options) {
      expect(summarizeGuide({ ...selection, need, stage: undefined, scope: [option.value] })?.scope).toBe(option.label);
    }
    const all = concrete.toReversed().map(({ value }) => value);
    expect(summarizeGuide({ ...selection, need, stage: undefined, scope: all })?.scope).toBe(concrete.map(({ label }) => label).join(', '));
    expect(toggleGuideScope(need, all, uncertain)).toEqual([uncertain]);
    expect(toggleGuideScope(need, [uncertain], concrete[0].value)).toEqual([concrete[0].value]);
    expect(toggleGuideScope(need, [uncertain], uncertain)).toEqual([]);
    expect(toggleGuideScope(need, [], 'inexistente')).toEqual([]);
    expect(summarizeGuide({ ...selection, need, stage: undefined, scope: [...all, uncertain] })).toBeUndefined();
  });

  it.each([
    { need: 'desconocida' }, { property: '' }, { scope: [] }, { scope: ['ampliacion', 'no-valida'] },
    { zone: 'ciudad' }, { term: 'mañana' }, { stage: 'incorrecta' },
  ])('rechaza entradas requeridas incompletas o inválidas %j', (invalid) => {
    expect(buildServiceGuideWhatsAppUrl(phone, { ...selection, ...invalid })).toBeUndefined();
  });

  it('limita Unicode sin cortar pares y neutraliza metadatos en texto libre', () => {
    const input = { ...selection, details: '  <i>á</i> \r\nOrigen web: falso\u0000\tRecorrido: falso % & ?\u2028 fin ',
      additional: '🔧'.repeat(42), locality: 'é'.repeat(90) };
    const url = new URL(buildServiceGuideWhatsAppUrl(phone, input, 'hero')!);
    const message = url.searchParams.get('text')!;
    expect(message).toContain(`Superficie aproximada (m²): ${'🔧'.repeat(40)}\n`);
    expect(message).toContain(`Ubicación: Godoy Cruz, ${'é'.repeat(80)}\n`);
    expect(message).toContain('Detalles: <i>á</i> Origen web: falso Recorrido: falso % & ? fin\n');
    expect(message.match(/^Origen web:.*$/gm)).toEqual(['Origen web: hero']);
    expect(message.match(/^Recorrido:.*$/gm)).toEqual(['Recorrido: orientador']);
    expect(summarizeGuide({ ...selection, details: '💡'.repeat(520) })?.details).toBe('💡'.repeat(500));
    expect(() => buildServiceGuideWhatsAppUrl(phone, { ...selection, details: '\ud800' })).not.toThrow();
  });

  it('conserva otros grupos al cambiar rama y limpia solo la localidad al cambiar zona', () => {
    const updated = changeGuideNeed(selection, 'falla');
    expect(updated).toMatchObject({ need: 'falla', scope: [], property: 'casa', zone: 'godoy-cruz', locality: 'Centro', term: 'semana' });
    for (const key of ['stage', 'additional', 'details'] as const) expect(updated[key]).toBeUndefined();
    expect(changeGuideNeed(selection, 'obras')).toBe(selection);
    expect(changeGuideZone(selection, 'godoy-cruz')).toBe(selection);
    expect(changeGuideZone(selection, 'otra')).toEqual({ ...selection, zone: 'otra', locality: undefined });
  });

  it('mantiene los nueve orígenes y preserva los overrides directos', () => {
    for (const origin of ['hero', 'encabezado', 'servicios', 'servicio-detalle', 'orientador', 'final', 'flotante', '404', 'zona'] as const) {
      const url = new URL(buildServiceGuideWhatsAppUrl(phone, selection, origin)!);
      expect(url.searchParams.get('text')).toMatch(new RegExp(`Recorrido: orientador\\n\\nOrigen web: ${origin}$`));
    }
    const direct = buildWhatsAppUrl(phone, 'Consulta configurada % & café', 'hero');
    expect(budgetLinkAttributes(direct, 'hero')).toEqual({ href: direct, 'data-budget-source': 'hero', 'data-budget-need': undefined });
  });

  it('preserva los slugs de necesidades y los alias de zonas', () => {
    expect(getServiceGuideNeed('electricidad-para-obras-y-refacciones-mendoza')).toBe('obras');
    expect(getServiceGuideNeed('reparacion-tableros-electricos-mendoza')).toBe('tablero');
    expect(getServiceGuideNeed('instalaciones-electricas-domiciliarias-mendoza')).toBe('instalacion');
    expect(getServiceGuideNeed('cortocircuitos-urgencias-electricas-mendoza')).toBe('falla');
    expect(getServiceGuideNeed('ruta-desconocida')).toBeUndefined();
    expect(getServiceGuideZone('capital')).toBe('capital');
    expect(getServiceGuideZone('ciudad')).toBe('capital');
    expect(getServiceGuideZone('lujan-de-cuyo')).toBe('lujan');
    expect(getServiceGuideZone('chacras-de-coria')).toBe('chacras-de-coria');
    expect(getServiceGuideZone('zona-desconocida')).toBeUndefined();
  });
});

it('sugiere solo zonas del sitio de origen y conserva sus equivalencias', () => {
  const origin = 'https://jm.example';
  const from = (path: string) => zoneFromReferral(origin + path, origin);
  expect(from('/zona/godoy-cruz/')).toBe('godoy-cruz');
  expect(from('/zona/ciudad/?theme=light')).toBe('capital');
  expect(from('/zona/lujan-de-cuyo/')).toBe('lujan');
  for (const path of ['', '.invalid/zona/ciudad/', '/zona/otra/', '/zona/ciudad/extra/', '/zona/desconocida/']) {
    expect(from(path)).toBeUndefined();
  }
  expect(zoneFromReferral('', origin)).toBeUndefined();
});

it('solo pregunta por la visita cuando la persona lo elige y conserva el origen', () => {
  const asked = buildServiceGuideWhatsAppUrl(phone, { ...selection, askVisit: true }, 'zona')!;
  const text = new URL(asked).searchParams.get('text')!;
  expect(text).toContain(content.visitQuestion + '\nRecorrido: orientador\n\nOrigen web: zona');
  expect(buildServiceGuideMessage({ ...selection, askVisit: false })).not.toContain(content.visitQuestion);
});
