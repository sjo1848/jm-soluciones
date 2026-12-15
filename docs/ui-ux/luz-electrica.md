# Luz eléctrica · 14 de diciembre · PR #28

La selección de [Cobre](https://cobre-pr28.jm-soluciones.pages.dev/) se abre en Campo. El pedido de JM prioriza una lectura eléctrica. Se retira Eclipse del selector. La [entrega anterior](https://46a1a976.jm-soluciones.pages.dev/) conserva las tres obras originales para cotejar. La decisión final sigue abierta en #27. Todo el montaje se limita al candidato navegable.

## Decisiones artísticas

- [Campo](https://cobre-pr28.jm-soluciones.pages.dev/campo/) toma dos polos y un haz de líneas. Un pulso cruza el plano central y se extingue al llegar. La primera prueba perdía el dibujo por exceso de luz. Se redujo la dispersión y se separaron las líneas. Es la recomendación de diseño por la continuidad con los tonos de Cobre y la legibilidad del título.
- [Filamento](https://cobre-pr28.jm-soluciones.pages.dev/filamento/) traduce el calentamiento de una espiral en una transición de cobre a blanco cálido. La cara posterior se desenfoca. El paso de la espiral se ajusta en vertical. Es la opción más cercana a la iluminación doméstica, con el riesgo de parecer un resorte.
- [Arco](https://cobre-pr28.jm-soluciones.pages.dev/arco/) contrapone un núcleo frío y extremos cálidos. Las ramificaciones pierden intensidad con la distancia. La descarga respira sin destellos bruscos. Es la lectura eléctrica más literal y puede evocar una falla.
- [Pliegue](https://cobre-pr28.jm-soluciones.pages.dev/pliegue/) y [Relieve](https://cobre-pr28.jm-soluciones.pages.dev/relieve/) ahora separan la superficie del fondo. Se trabajó la reflexión rasante en la primera y la superposición de crestas en la segunda. Se gana estabilidad del detalle a cambio de menos deformación libre.

Las ilustraciones procedurales son interpretaciones. El material comercial que se revela al bajar sigue siendo la fotografía original de JM, con el mismo encuadre al terminar, leyendas y cambio manual. La animación de entrada usa la posición del bloque de fotos en el documento, con acercamiento inicial del 14 % y apertura gradual de la exposición. Se evita capturar el desplazamiento. En movimiento reducido se muestra la composición fija y se suprime la entrada. Sin soporte de la línea de tiempo de vista se conserva la foto visible. Referencias de implementación en [Chrome Developers](https://developer.chrome.com/docs/css-ui/scroll-driven-animations) y [web.dev](https://web.dev/articles/animations-guide).

## Coste y evidencia local

Se reemplazó el cálculo WebGL por cuadro con planos WebP precalculados en Node y composición mediante transformaciones y opacidad. Las escenas eléctricas combinan dos exposiciones registradas sobre la misma geometría. Se recortó la mitad vacía y se evitó el canal alfa en esas tres. Campo pasó de 280 256 a 175 428 bytes horizontales y de 151 064 a 90 210 verticales. Se pide únicamente el par de la escena y orientación actual.

Una corrida de Chromium local por escena, 2,2 s tras aparecer el control, densidad 1. Mediana y percentil 90 de intervalos de requestAnimationFrame en ms. La variación por carga del equipo impide extrapolar a teléfonos físicos o garantizar una tasa mínima.

| Escena | 1440 × 900 | 390 × 844 | WebP horizontal / vertical en bytes |
|---|---:|---:|---:|
| Campo | 17 / 32 | 17 / 19 | 175428 / 90210 |
| Filamento | 22 / 41 | 17 / 19 | 82858 / 37766 |
| Arco | 17 / 18 | 17 / 19 | 81428 / 44772 |
| Pliegue | 17 / 33 | 17 / 20 | 207854 / 125254 |
| Relieve | 17 / 33 | 17 / 21 | 150030 / 94794 |
| Pliegue anterior | 26 / 37 | 22 / 36 | — |
| Relieve anterior | 46 / 65 | 18 / 28 | — |

Para regenerar los planos con las dependencias instaladas en site, ejecutar desde la raíz `node scripts/optica/electric.mjs` y `node scripts/optica/plates.mjs`. Se usa Sharp de la instalación de Astro. Los WebP versionados bastan para [ensamblar la vista](optica.md#reproducción-independiente-de-producción). La prueba adicional scripts/optica-qa.js verifica la interacción, la transición y la geometría de las cinco escenas en 17 tamaños. La integración en el build habitual sigue pendiente de selección.
