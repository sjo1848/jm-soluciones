# Hoja de Ruta y Decisiones - jm-soluciones

## 2026-12-14 · Luz eléctrica

- [Campo, Filamento y Arco](ui-ux/luz-electrica.md) se suman a Pliegue y Relieve. Se retira Eclipse del selector y se enlaza la exposición de la primera foto al desplazamiento. Solo en la vista previa de #28 bajo #27.
## 2026-12-14 · Nitidez de Eclipse

- [Corrección de la curva y el reflejo](ui-ux/pantalla-completa.md#nitidez-de-eclipse) para #27 y PR #28. Prueba de resolución y alineación tras interacción. Solo en la vista previa.

## 2026-12-13 · Portada inmersiva

- [Luz de borde a borde](ui-ux/pantalla-completa.md) en #27 y PR #28. Tres escenas a pantalla completa, cabecera integrada y encuadres verticales. Eclipse abre la comparación. Producción sin cambios.

## 2026-12-13 · Estudios de luz

- [Pliegue, Eclipse y Relieve](ui-ux/optica.md) en el PR #28 bajo #27. Tres portadas de evaluación con control táctil y por teclado, resolución adaptativa y respaldo estático. Sin cambios en la compilación de producción.

## 2026-12-13 · Tipografía de Cobre

- [Estudio y mediciones](ui-ux/tipografia-cobre.md) de seis familias rectas en #27 y PR #28. Manrope variable, jerarquía de portada y presupuesto, ajuste de enlaces en 320 px. Solo candidato.

## Candidato de identidad del 2026-12-12

- [Cobre](ui-ux/cobre.md) continúa el PR #25 bajo [#27](https://github.com/sjo1848/jm-soluciones/issues/27). Firma gráfica interactiva, portada manual, galería editorial, catálogo con fotos y cierre «Contanos qué proyecto tenés en mente». Se conservan las rutas, el asistente y la atribución de WhatsApp. La compilación candidata se evalúa separada de producción.

- Revisión del 2026-12-12 en el PR #28. Firma compartida, pulso alineado, jerarquía móvil y encuadre de la obra. Pruebas de navegación táctil y proporciones en [Cobre](ui-ux/cobre.md). La evaluación externa se limita a una vista previa independiente de main.

- Medición del 2026-12-12 en #27. El cambio de altura adelantaba la descarga del retrato de Servicios en 390 × 844. Se redujo la anticipación del observador de 360 a 120 px y se agregó cobertura de regresión.

- 2026-12-12 · [Cobre en el recorrido completo](ui-ux/cobre.md). PR #28 e issue #27. Cuatro fichas de servicio, seis zonas, 404, navegación móvil, visor de obras y sugerencia editable de zona en el presupuesto.

- 2026-12-12 · [Primera contratación](operacion/primera-contratacion.md), #27 y PR #28. Fotos de JM al compartir, títulos de servicio, aprobación previa, pregunta opcional sobre visita y herramienta local para acordar condiciones. Sin activación de canales externos.

## Objetivo

Mantener una referencia unica de contexto para producto, contenido y despliegue.

## Estado de referencia (2026-03-04)

- Marca principal: `jm-soluciones`.
- Landing orientada a servicio tecnico electrico en Gran Mendoza.
- Fase actual: desarrollo interno (pre-QA), sin salida productiva.
- Deploy productivo: pendiente (sin dominio por ahora).
- Demo externa: disponible por Cloudflare Tunnel temporal.

## Estado de producción (2026-12-07)

- Cloudflare Pages entrega la home por HTTPS y redirige HTTP a HTTPS. La URL pública vigente es `https://jm-soluciones.pages.dev`.
- El HTML publica canonical a `localhost` y el sitemap anuncia URLs locales. La API de Cloudflare confirmó el despliegue productivo `0a00f7f` desde `main` y que `PUBLIC_SITE_URL` falta en Production.
- El PR #9 sigue abierto. Se documentó el procedimiento de lanzamiento y se prepararon materiales para comenzar la captación por WhatsApp y referidos con ARS 0.

## Decisiones tomadas

### 2026-03-04

- Se elimino documentacion heredada que mezclaba otra marca/proyecto.
- Se unifico documentacion activa en `docs/README.md`.
- Se establecio `jm-soluciones` como default en contenido y variables de entorno.
- Se mantuvo WhatsApp con color verde clasico para CTA.
- Se dejo opcion de demo publica gratis via Cloudflare Tunnel.
- Se cargaron imagenes temporales de demo en galeria y OG hasta recibir fotos finales del cliente.

### 2026-03-14

- Se restauraron `trabajo-01.jpg` a `trabajo-04.jpg` usando imagenes disponibles del set temporal para asegurar build y preflight.
- Se habilito barra de acciones en mobile (`MobileActionBar`) con CTA de WhatsApp y llamada.
- Se oculto el flotante de redes en mobile para evitar superposicion con la barra inferior.

### 2026-03-16

- Se documentó la infraestructura operativa real basada en `docker compose`.
- Se creó una línea documental versionada para UI/UX y CRO en `docs/ui-ux/`.
- Se registró un relevamiento integral `v1` del estado actual del sitio.
- Se definió un plan maestro `v1` para evolución de UI/UX, confianza y conversión.
- Se consolidó WhatsApp como único CTA activo; la llamada quedó como dato de referencia no clickeable.
- Se inició la `Fase 0` del plan maestro para alinear scripts, métricas y documentación con el producto actual.
- Se cerró la `Fase 0` del plan maestro con validación en contenedor y scripts de smoke/integridad alineados a la estrategia actual.
- Se cerró la `Fase 1` del plan maestro reposicionando el mensaje principal hacia obras y refacciones.
- Se cerró la `Fase 2` del plan maestro reescribiendo el cierre comercial desde presupuesto técnico y coordinación de visita.
- Se cerró la `Fase 3` del plan maestro endureciendo señales de confianza, diferenciales y testimonios.
- Se cerró la `Fase 4` del plan maestro optimizando microcopy y continuidad de conversión entre hero, servicios, detalle y CTA final.
- Se cerró la `Fase 5` del plan maestro dejando una atribución mínima real en WhatsApp y un resumen semanal base a partir del CSV.
- Se cerró la `Fase 6` del plan maestro con validación integral, override de tema para QA y snapshots de evidencia en `output/qa-snapshots/`.
- Se cerró el ciclo `v1` de UI/UX y CRO y se abrió una nueva iteración documentada `v2`.
- Se creó un nuevo relevamiento `v2`, un nuevo plan maestro `v2` y una nueva bitácora de seguimiento en `docs/ui-ux/`.
- Se inició la `Fase 1` de `v2` para reencuadrar proceso, FAQ y páginas de servicio desde una lógica de relevamiento y presupuesto.
- Se cerró la `Fase 1` de `v2` con validación en contenedor, integridad de `dist` y smoke HTTP en desarrollo.
- Se cerró la `Fase 2` de `v2` profundizando comercialmente las páginas de servicio con contenido estructurado por alcance, highlights y trabajos frecuentes.
- Se habilitó `server.allowedHosts` en Astro dev para soportar demos externas temporales vía Cloudflare Tunnel sin bloqueo de host.
- Se cerró la `Fase 3` de `v2` unificando categorías, especialidades y lenguaje técnico con foco en obras, tableros, instalaciones y puesta en seguridad.
- Se cerró la `Fase 4` de `v2` con validación integral y evidencia visual en `output/playwright/v2-validation/`.
- Se ejecutó `preflight_release.sh` con éxito en `STAGING_PORT=8088` y se dejó nueva evidencia en `docs/deploy/evidencia/`.
- Se corrigió `scripts/preflight_release.sh` para que la limpieza de `web_staging` no baje el servicio `web` de desarrollo.
- Se documentaron los insumos finales pendientes de negocio y activos en `docs/deploy/insumos-finales-pendientes-2026-03-16.md`.
- Se integró el nuevo set de fotos reales ubicado en `site/src/assets/gallery/fotos/` para la galería principal y fondos visibles de la home.
- Se confirmó que el material fotográfico cargado actualmente es real; quedó cerrado el pendiente de reemplazo de galería.
- Se reorganizó `site/src/assets/gallery/` por tipologias reales de trabajo (`rieles-dicroicas`, `construccion-tradicional`, `construccion-seco`, `tableros`, `exteriores-y-complementos`) y se renombraron los archivos usados con nombres descriptivos.
- Se reemplazó la galería plana por una galería curada con filtros por tipo de instalacion para reducir repeticion visual y mejorar lectura comercial.
- Se incorporó una foto real de tablero como referencia principal de la categoria de tableros y del servicio asociado.
- Se desactivó Instagram de la UI y del `sameAs` por decisión de producto, dejando puntos de reactivación comentados en código.
- Se confirmó `PUBLIC_WHATSAPP` como dato válido actual; dirección final y dominio siguen pendientes.

### 2026-08-04

- Se corrigió `scripts/check_gallery_assets.sh` para la estructura actual de galería: ahora valida categorías por tipología (carpetas no vacías) y la existencia de los archivos realmente referenciados en `landing.ts` e `index.astro`, eliminando falsos positivos de CI que buscaban archivos legacy (`trabajo-01.jpg`).
- Se implementó SEO local: 7 páginas por zona (`/zona/{slug}`) para Capital, Godoy Cruz, Guaymallén, Luján de Cuyo, Las Heras, Chacras de Coria y Ciudad, con contenido único por localidad.
- Se agregó schema JSON-LD por zona (`LocalBusiness` + `Service` + `BreadcrumbList`) en `buildLocalZonePageSchema`.
- Se enlazaron las zonas de la home hacia las nuevas páginas locales (internal linking para indexación).
- Se sumó el origen `zona` a la atribución de WhatsApp.
- Se alineó el origen `zona` en el sistema de métricas: valores permitidos en `docs/operacion/metricas/README.md` y conteo en `scripts/generate_weekly_metrics.sh`.
- Se incorporó Vitest como framework de tests unitarios (`site/vitest.config.mts`) con script `npm run test`.
- Se agregaron 13 tests unitarios para `whatsapp.ts` (construcción de URL, limpieza de teléfono, orígenes) y `seo.ts` (schemas de servicio, landing y zona). Validación: `check` sin errores, tests 13/13, build 13 páginas.
- Se abrió el issue `#1` para consolidar el baseline de QA, CI y release mediante un flujo trazable de issue, rama y pull request.
- Se unificó el núcleo del quality gate en `npm run release:preflight`, que ahora ejecuta `check`, `test` y `build`.
- Se corrigieron `make check` y `scripts/preflight_release.sh` para instalar dependencias con `npm ci` dentro de contenedores limpios.
- Se incorporó `npm run test` al workflow de GitHub Actions y se habilitó CI para ramas `agent/**`.
- Se alinearon `README.md` y `AGENTS.md` con el estado real, las variables públicas y el flujo de trabajo vigente.

### 2026-08-04 — Iteración UX/UI profesional

- Se registró la auditoría comercial `docs/ui-ux/AUDITORIA_COMERCIAL_V3_2026-08-04.md` con foco en percepción profesional, claridad y conversión.
- Se simplificó el encabezado mobile eliminando la navegación duplicada y reduciendo la altura antes del contenido principal.
- Se incorporó un CTA persistente de presupuesto en el encabezado desktop y dentro del menú mobile.
- Se reorganizó la home según intención comercial: propuesta de valor, confianza, servicios y proceso antes de la galería.
- Se refinó el hero con una jerarquía más clara, CTA primario a WhatsApp, CTA secundario a trabajos y una guía de consulta en tres pasos.
- Se incorporó una capa visual más sobria y legible mediante `professional.css`, reduciendo efectos decorativos y adoptando tipografía neutral.
- Se convirtió la galería en una selección progresiva: nueve trabajos iniciales, filtros por categoría y expansión voluntaria para evitar que domine la página.
- Se agregó QA visual automatizado con capturas de home mobile, tablet, desktop y página de servicio, publicadas como artefacto de GitHub Actions.
- La revisión visual final confirmó coherencia responsive y correcta presentación de hero, servicios, galería progresiva y páginas internas.
- Validación final: Astro check sin errores, 13/13 tests, build de 13 páginas, integridad de `dist`, galería, smoke HTTP y snapshots responsive en verde.

### 2026-12-07 — Solicitud de servicio en la portada

- Se priorizó la acción «Solicitar servicio por WhatsApp» en la primera pantalla y se alinearon el encabezado y la barra móvil. El botón inicia la consulta con el mensaje prellenado y conserva la atribución por CTA.
- Se añadió una indicación breve para que el cliente comparta la zona y el trabajo que necesita. El catálogo y el orientador siguen disponibles para quienes están evaluando servicios.
- Validación en Docker con 17 tests, build, integridad, galería y smoke HTTP. Playwright verificó que el CTA queda visible al abrir la portada entre 320 y 1440 px de ancho y comprobó el acceso a WhatsApp con una respuesta simulada.
- La revisión del PR habilitó el menú en tablet y su desplazamiento en pantallas bajas. La atribución del encabezado se distingue como `encabezado` y el resumen semanal incluye también `orientador`.

### 2026-12-07 — Revisión editorial comercial

- El issue #13 aprobó una portada con lenguaje breve, fotos reales, servicios y presupuesto por WhatsApp. JM confirmó 5 años de experiencia.
- Se simplificaron las fichas, las zonas, las condiciones y el orientador opcional. Se retiraron los testimonios, los casos pendientes de validar y las valoraciones generadas por el sitio. Se conservaron las rutas, el catálogo y los orígenes de WhatsApp.

### 2026-12-07 — Solicitud guiada de presupuesto

- Los accesos de presupuesto abren un único diálogo compartido por página, con tarjetas y avance automático. Las fichas y zonas preseleccionan su contexto. El mensaje final conserva el origen y agrega `Recorrido: orientador`.

### 2026-12-08 — Simplificación comercial del candidato (issue #15)

- La portada concentra la navegación en servicios, trabajos y cobertura. La galería conserva las 24 fotos y el cierre enlaza al diálogo de presupuesto.
- Fichas, zonas y error comparten las condiciones del footer. Las fichas alimentan el catálogo estructurado. Se conservan las rutas existentes y los orígenes de WhatsApp.
- Los tres pasos de la guía se conservan. El resultado muestra las respuestas en tres filas y la atribución queda en el mensaje de WhatsApp.
- La configuración productiva de `PUBLIC_SITE_URL` y la comprobación de WhatsApp con la cuenta real siguen pendientes para el lanzamiento.

### 2026-12-08 — Preparación de publicación (issue #17)

- La portada suma el enlace directo a WhatsApp con origen `hero`. «Pedir presupuesto» abre el diálogo de tres pasos.
- Se midió la carga inicial de la galería y se probó la descarga de la imagen ampliada al abrirla. El PR registra las métricas y las trazas.
- El [procedimiento de publicación y rollback](deploy/publicacion-candidato-17.md) documenta la promoción del árbol conjunto y los bloqueantes de Production.

### 2026-12-08 — Hero fotográfico y presupuesto adaptativo (issue #20)

- El candidato desde producción incorpora cuatro fotos en la portada, cinco pasos de presupuesto con revisión editable y el título de cierre «¿Qué trabajo necesitás hacer?».
- El acceso directo y la atribución conservan el contrato vigente. Las respuestas del asistente se mantienen en memoria hasta cerrar la sesión.

### 2026-12-09 — Última iteración UX del PR #21

- El candidato concentra la protección del fondo sobre el texto del hero y agrupa los datos opcionales del alcance en un desplegable. El mensaje y los controles de navegación conservan el comportamiento aprobado.

### 2026-12-10 — SEO de fichas y consolidación de Capital (issue #22)

- El candidato separado parte del PR #21 y conserva su interfaz. Actualiza metadatos y los párrafos aprobados de las fichas, retira el enlace al alias y propone HTTP 301 de Capital a Ciudad.
- El grafo usa una identidad Electrician común, mantiene las seis zonas y verifica referencias en las once canónicas. La validación HTTP requiere soporte para `_redirects`.
- Producción seguía sirviendo las doce rutas del inventario previo. La preferencia de Google y los datos de tráfico de Capital requieren Search Console antes de una publicación autorizada.

### 2026-12-10 — Medición y preparación orgánica ARS 0 (issue #7)

- Registro privado con consultas, presupuestos, aceptaciones y cobros por separado. El informe distingue canal de adquisición, CTA y recorrido.
- Las plantillas públicas están vacías. Los ejemplos son sintéticos y el generador los rechaza. La migración conserva únicamente hechos verificables.
- Piloto de 30 días con oferta publicada y metas comerciales. La activación efectiva depende de los canales autorizados y de la verificación del Perfil de Empresa.

### 2026-12-10 — Revisión previa a la publicación conjunta

- Se verificaron en lectura GitHub, el despliegue de Production, la URL canónica configurada y Node 24.23.0.
- El [procedimiento conjunto](deploy/publicacion-conjunta-21-23.md) fija una única actualización de `main`, validación de 11 canónicas y rollback al despliegue activo inmediatamente anterior.
- La [revisión de dependencias](deploy/revision-dependencias-21-23.md) documenta los avisos de la cadena de compilación y el riesgo residual.

### 2026-12-11 — Cierre y portada (issue #24)

- Sobre la publicación conjunta `dff4571`, el candidato cambia el cierre a «Contanos qué proyecto tenés en mente» y conserva «Pedir presupuesto» y su origen `final`.
- El título y el botón entran una vez al llegar al cierre. Se respeta la preferencia de movimiento reducido y se mantiene el contenido accesible sin JavaScript.
- El ajuste posterior del PR #25 equilibra los renglones del título con un máximo de 20ch y adapta el espacio lateral en pantallas angostas. Conserva la animación y el CTA.
- La portada mantiene las cuatro fotos, la rotación de seis segundos, el fundido de 800 ms y las pausas automáticas. El único control de movimiento es «Pausar fotos» debajo de la imagen, sin puntos ni cápsula. La elección persiste hasta reanudar en el mismo navegador si admite almacenamiento local. Si lo bloquea, se mantiene durante la visita. Con movimiento reducido no hay rotación ni control de pausa.

## Pendientes priorizados

1. Completar el recorrido en celular y confirmar recepción real en la cuenta de JM.
2. Documentar la revisión de Capital con Search Console si hay acceso, o el riesgo SEO residual si el dato sigue desconocido.
3. Confirmar el SHA y la autorización para publicar. Ejecutar la validación y el rollback según el procedimiento conjunto.
4. Registrar consultas, presupuestos, trabajos y cobros desde la primera activación.

### 2026-12-07 — Remediación de dependencias

- El issue #10 sigue la actualización de Astro, Node y herramientas de build. La web de Cloudflare Pages continúa siendo estática. El cambio debe validar la versión de Node de build y el quality gate antes de cualquier integración.

## Regla de continuidad

- Cada cambio relevante debe registrarse en este archivo con fecha.
- Si cambia una decision, no borrar historia: agregar una nueva entrada.
- Si hay conflicto entre documentos, prevalece:
  1. Este archivo (`docs/HOJA_DE_RUTA.md`)
  2. `docs/deploy/README.md`
  3. `README.md`

## Checklist rapido por iteracion

1. Actualizar contenido, lógica o estilos.
2. Ejecutar `npm ci` y `npm run release:preflight` en contenedor.
3. Verificar `check_dist_integrity.sh`.
4. Verificar `check_gallery_assets.sh`.
5. Ejecutar smoke HTTP cuando el cambio afecte salida o despliegue.
6. Registrar el resultado en esta hoja.
7. Integrar mediante pull request con CI en verde.

## Traspaso a nuevo chat (2026-03-05)

Nota: este bloque es historico y refleja el estado del proyecto al 2026-03-05. El estado vigente es el documentado mas arriba en `Decisiones tomadas` y `Pendientes priorizados`.

- Estado: limpio de referencias AMR/Refrigeracion.
- Marca default aplicada: `jm-soluciones`.
- Galeria actual: imagenes temporales de demo (pendiente reemplazo por fotos reales).
- Validaciones: `check`, `build`, `check_dist_integrity` en OK.
- Demo publica temporal: tunnel Cloudflare activo al momento del cierre (URL cambia por sesion).

Pendientes activos:
1. Reemplazar fotos temporales por fotos reales.
2. Confirmar datos finales de contacto/redes.
3. Definir dominio y `PUBLIC_SITE_URL` final.
4. Ejecutar preflight final y evidencia de release.
