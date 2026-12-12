# Dirección de producto de JM · 12 de diciembre de 2026

[Seguimiento central #27](https://github.com/sjo1848/jm-soluciones/issues/27) · [Referencia técnica #25](https://github.com/sjo1848/jm-soluciones/pull/25) · [Investigación #26](https://github.com/sjo1848/jm-soluciones/pull/26) · [Comparador, referencias y capturas](README.md)

## Decisión

Una sola presencia para Gran Mendoza. La persona que prepara una obra necesita examinar cómo trabaja JM. Quien tiene una falla necesita reconocer su problema y llegar al contacto de inmediato. La portada debe resolver ambas situaciones. El objetivo económico se sigue desde la consulta calificada hasta el cobro.

La próxima iteración visual será **Oficio** dentro de la aplicación Astro. De **Taller** se adopta el lenguaje concreto del índice de servicios. De **Luz** se conserva el pie de foto que explica qué se ve. Se descartan tres sitios paralelos, el reemplazo del asistente por un formulario genérico, la carga de fotos en base64 y las animaciones cuya única función sea decorar. La decisión es de diseño para evaluación. La identidad definitiva y el lanzamiento siguen abiertos.

### Un solo recorrido de implementación

1. Mantener main dff4571 como referencia publicada y de reversión. Congelar #25 en 527c677 como referencia funcional. Reservar #26 para documentación, pruebas de comparación y evidencia. No encadenar dos publicaciones. Git puede combinar ambas ramas sin conflicto, pero eso solo agregaría documentación al aspecto de #25.
2. El próximo cambio de producto parte de la referencia técnica de #25, tras cotejar cualquier avance de main. Usar un único candidato Astro en borrador asociado a #27. Incorporar la dirección visual directamente en los componentes existentes. Revisar la diferencia completa contra main. Evitar un sitio paralelo o un interruptor de versiones en producción.
3. Una vez que el candidato cubra y pruebe los cambios conservados de #25, marcarlo como sustituido en GitHub y conservar los SHA y capturas. Hasta entonces ambos borradores permanecen disponibles. No integrar automáticamente los PR anteriores #14, #16 y #18. Contrastar sus pendientes contra lo ya publicado antes de reabrir trabajo.
4. Antes de cualquier publicación identificar el SHA exacto, el despliegue anterior y el procedimiento de reversión. Requiere autorización expresa. No se modifica Cloudflare durante la exploración.

## Especificación de la primera evaluación

| Superficie | Conservar | Evolucionar y comprobar |
| --- | --- | --- |
| Identidad | JM Soluciones Eléctricas, voseo, Gran Mendoza, actividad y alcance visibles | Marfil, grafito y acento cobre. Ensayar una serif de títulos con la sans existente y sus alternativas locales. La firma tipográfica es provisional. Verificar contraste, tema oscuro, glifos y saltos con fuentes lentas. |
| Inicio | Un H1 descriptivo, ubicación, presupuesto guiado, contacto directo y acceso a servicios | Mostrar una instalación terminada y trabajo en proceso sin dar por hecho que corresponden al mismo encargo. Probar «De la obra a la última conexión» como expresión editorial junto al servicio explícito. No ocultar el acceso a fallas detrás de la galería. |
| Fotografías | Cuatro trabajos destacados, las 24 imágenes y cinco categorías, filtros, ampliación, teclado y texto alternativo | Primera imagen estable y otras vistas elegibles mediante controles accesibles. Evitar la rotación en la propuesta. Mantener la pausa de #25 en cualquier versión automática. Recuperar la elección directa que #25 quitó respecto de main. No presentar una foto documental como decorativa. |
| Servicios y zonas | Cuatro fichas de servicio y seis locales, enlaces rastreables, contenido útil, alcance y condiciones | Índice por necesidad con títulos descriptivos. «Tengo una falla» conduce al diagnóstico y a la disponibilidad. Mantener los avisos existentes. Los detalles en línea no deben sustituir las fichas. |
| Consulta | Acceso directo, guía adaptativa, edición del resumen, volver, reiniciar, precarga de servicio y zona, limpieza de datos al cambiar de rama | Diferenciar «Pedir presupuesto» y «Consultar por WhatsApp». Conservar los orígenes reales y la indicación de recorrido. Mantener enlaces sin JS. No contar un clic como consulta recibida. |
| Cierre | Equilibrio de renglones, CTA con origen final, foco, contenido inicial visible y preferencia de movimiento reducido de #25 | Evaluar una pregunta que incluya reparaciones. Conservar la entrada única solo si no interfiere con lectura, foco ni estabilidad. |

El orden previsto es portada con atajo a servicios, selección breve de trabajos, índice de necesidades, galería completa, cobertura, condiciones y contacto. La selección inicial reutiliza las fotos de la galería y enlaza a ella. Evitar dos descargas del mismo recurso y dos visores. Verificar permiso antes de destacar a personas identificables. No atribuir clientes, resultados, direcciones, matrículas ni disponibilidad sin respaldo.

## Auditoría verificable

Se revisaron los cambios, conversaciones y pruebas de los borradores. Se descargó el [artefacto de CI de #25](https://github.com/sjo1848/jm-soluciones/actions/runs/48920341308/artifacts/16592899034) y se inspeccionó una muestra móvil de portada, cierre, tema oscuro y resumen de falla. Contiene 113 archivos, incluidas dos grabaciones. La evidencia original de reproducción corresponde a #25. El artefacto es temporal. Las capturas comparativas se conservan en [el informe](README.md).

**#25.** Las comprobaciones de [rama](https://github.com/sjo1848/jm-soluciones/actions/runs/48920336706) y [PR](https://github.com/sjo1848/jm-soluciones/actions/runs/48920341308) pasaron. El control persistente de 44 px resuelve la ausencia de pausa de 126af59. El estado se conserva en memoria si falla el almacenamiento. La preferencia de movimiento reducido suspende la rotación. El título del cierre y el CTA se muestran sin JS. La última modificación 527c677 corrige la prueba de asociación aria-controls. La comparación visual de 99003e4 sigue siendo válida. Se pierde la selección directa de fotos de main. La reducción de controles tampoco soluciona la repetición de tarjetas o el escaso protagonismo del oficio. El botón de pausa no demuestra por sí solo accesibilidad integral.

**#26.** La revisión se refiere al comparador 596e41c. Los [controles de CI](https://github.com/sjo1848/jm-soluciones/actions/runs/48924992501) ejecutan el sitio base. La [prueba del comparador](prueba.js) cubre 15 combinaciones de ancho y dirección, y recorridos a 390 y 1360 px. Solo expande la primera ficha de servicio y zona por propuesta. No demuestra las cinco ramas del asistente, el cambio de tema, los enlaces SEO, la navegación sin JS ni la recepción. El generador toma valores por defecto de landing.ts, incluye el código del generador de URL como texto y mantiene su propio mapa de orígenes. Esta duplicación se limita al estudio. No portar esos mecanismos a Astro.

### Medición de compilaciones locales

Se usaron los mismos recursos, dependencias y PUBLIC_SITE_URL de producción para dff4571 y 527c677. El comparador es el archivo generado descargable, antes de ejecutar scripts.

| Medida | main | #25 | #26 comparador |
| --- | ---: | ---: | ---: |
| HTML de portada, bytes | 131364 | 130596 | 4625634 |
| Solo ese HTML en gzip local, bytes | 20046 | 20116 | 3338182 |
| CSS externo compilado, bytes en disco | 51158 | 51432 | integrado |
| Canónicas del sitio | 11 | 11 | 0 |
| Enlaces de WhatsApp en HTML inicial de portada | 14 | 14 | 0 |
| Accesos identificados al asistente en HTML de portada | 10 | 10 | 0 |
| Fotos etiquetadas en la galería inicial | 24 | 24 | 0 |

El HTML de #26 incluye datos de 24 fotos y cuatro fuentes. Sus elementos se crean con JavaScript. Las cifras anteriores no representan el tráfico completo ni los tiempos reales de carga. El CSS común cambia de nombre en todas las páginas del candidato. El comparador estático encontró iguales las rutas HTML, canónicas, JSON-LD, destinos y cantidades de WhatsApp, orígenes y necesidades de presupuesto, enlaces internos de servicios y zonas, cantidad de H1, mapas, robots y redirecciones. Una comparación estática no detecta diferencias de comportamiento.

Los dos builds pasaron check_release_seo.py con advertencias por posible truncamiento de cuatro títulos de servicios. #25 reporta además cuatro alertas moderadas de dependencias. Mantener su revisión separada de la identidad y verificar su vigencia antes de publicar.

### Reproducción

Compilar ambas revisiones en directorios separados con Node 24, npm ci y PUBLIC_SITE_URL=https://jm-soluciones.pages.dev. Ejecutar desde la raíz de la rama del estudio, sustituyendo las dos rutas de dist.

```sh
python3 docs/ui-ux/identidad/preparar.py
python3 docs/ui-ux/identidad/comparar.py /ruta/main/dist /ruta/candidato/dist output/identidad-jm/index.html
python3 -B -m unittest discover -s docs/ui-ux/identidad -p test_comparar.py
python3 scripts/check_release_seo.py https://jm-soluciones.pages.dev --dist /ruta/candidato/dist
```

Una diferencia exige revisar su significado. Los recuentos de botones son un diagnóstico para detectar pérdidas de contacto. No obligan a replicar botones redundantes. La prueba incluye cambios deliberados de destinatario, origen, enlaces, canónica, schema y encabezado.

## Evidencia necesaria para elegir el candidato

- **Tareas.** Comparar #25 y la propuesta en orden alternado. Pedir ubicar una falla, ver un ejemplo en seco, preparar un presupuesto de tablero en Godoy Cruz, editar la zona y encontrar WhatsApp directo. Registrar primer clic, tarea completada, confusiones, errores y recuerdo espontáneo de marca y actividad. Si se pierde el acceso a fallas, corregir la jerarquía antes de ampliar el diseño.
- **Accesibilidad.** Recorrer teclado, salto al contenido, foco visible y de retorno, Escape, zoom al 200 %, ancho de 320 px, contraste en ambos temas, lector de pantalla, movimiento reducido y ausencia de JavaScript. Probar teléfono físico además de emulación. No aceptar bloqueos ni pérdida de contacto.
- **Rendimiento.** Repetir en el mismo equipo y perfil móvil cinco cargas en frío por versión. Comparar medianas de LCP, CLS, bytes iniciales, solicitudes de fuentes e imágenes y respuesta al abrir la guía. Revisar dispersión y corregir retrocesos reproducibles. Medir interacciones reales cuando existan datos. No confundir una cifra de laboratorio con experiencia de campo.
- **Técnica.** Instalación limpia, Astro, Vitest, build, integridad, galería estricta, pruebas Python, SEO, staging HTTP, Playwright y capturas por SHA. CI permite fotos faltantes con --allow-missing. Ejecutar además scripts/check_gallery_assets.sh sin ese indicador. Si cambia el orden o se retira la rotación, sustituir las pruebas de estructura por pruebas equivalentes del nuevo comportamiento. Conservar las pruebas del asistente, enlaces sin JS y de atribución.
- **Negocio.** Con [#7](https://github.com/sjo1848/jm-soluciones/issues/7) seguir semanalmente consultas calificadas, presupuestos, aceptaciones y cobros. Calificada significa necesidad concreta en zona atendible. Separar presupuestos enviados sobre calificadas y aceptaciones sobre enviados. Mantener denominadores, fechas y desconocidos. Los cobros se cuentan por fecha efectiva. Usar [las plantillas privadas](../../operacion/metricas/README.md). GitHub conserva decisiones y metodología. No subir conversaciones, ingresos reales ni información personal. [#22](https://github.com/sjo1848/jm-soluciones/issues/22) reúne los datos verificables para futuros casos. No hay evidencia de mayor conversión ni ventas causadas por una alternativa.

Quedan pendientes la evaluación con personas, las mediciones del futuro candidato, el teléfono físico, la recepción autorizada en WhatsApp y la verificación comercial previa a publicación. Este estudio no ejecuta envíos, publicidad, despliegues ni cambios de cuenta.
