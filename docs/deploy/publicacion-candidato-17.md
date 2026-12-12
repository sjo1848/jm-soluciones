# Publicación y rollback del candidato de JM Soluciones

Documento histórico de la publicación de #17. El [procedimiento vigente de publicación conjunta](publicacion-conjunta-21-23.md) identifica la pila #21 y #23 y las once canónicas del nuevo candidato.

La revisión del issue #17 parte del PR #16 en `609317a6bfb6eb61c60d29ee24a38a4ea62acd76`. La base observada de `main` y de producción es `0a00f7f4473582f72d5d3b51142fb18b7e2585d4`. El PR de implementación registra los heads completos, el árbol del candidato, el CI conjunto y la evidencia local.

La combinación usa primero la pila #9 → #14 → #16 → issue #17 y luego incorpora #11 para SEO y #12 para dependencias. La rama de validación se usa para ejecutar CI. La promoción del árbol requiere revisión final y autorización explícita del usuario.

## Confirmaciones de producción

La lectura del proyecto existente en Cloudflare Pages confirmó la rama `main`, el deploy automático habilitado, las vistas previas desactivadas y el build en `site` con `npm run build` y salida `dist`. El despliegue activo observado es `5bffe993-e265-40c8-bb6c-67b298c6e102`. [Versión inmutable observada](https://5bffe993.jm-soluciones.pages.dev/)

1. En Cloudflare, abrir **Workers & Pages → jm-soluciones → Settings → Variables and Secrets** y elegir el entorno **Production**. La consulta del 8 de diciembre de 2026 mostró `PUBLIC_SITE_URL` ausente. Confirmar y, con autorización, cargar `https://jm-soluciones.pages.dev` antes de construir el sitio. Verificar que el build use Node 24, declarado por #12 en `site/.node-version`. `NODE_VERSION` estaba ausente. [Configuración de build de Pages](https://developers.cloudflare.com/pages/configuration/build-configuration/)
2. Confirmar con el titular el número y la etiqueta de teléfono. La configuración observada carece de overrides `PUBLIC_WHATSAPP`, `PUBLIC_PHONE_LABEL`, `PUBLIC_WHATSAPP_MESSAGE` y de copy/SEO. Por defecto aplica el contenido del candidato. Si el titular requiere overrides, comprobar antes del build el destino de `wa.me` y `tel:`, los textos aprobados y la ausencia de marcadores de saludo o plantillas antiguas. [Variables de Pages por entorno](https://developers.cloudflare.com/pages/functions/bindings/#environment-variables)
3. JM y el usuario acuerdan el texto de prueba y comprueban la recepción en la cuenta real. Pueden usar el candidato local con el destino confirmado y registrar fecha, resultado y titular que confirmó la recepción, sin guardar conversaciones ni datos de clientes en GitHub. La prueba automatizada cubre la apertura y el mensaje mediante un destino simulado.
4. En **Deployments**, registrar el ID, SHA y URL inmutable del despliegue activo inmediatamente antes de publicar. Confirmar el candidato exacto y guardar de forma privada cualquier valor previo que deba restaurarse.

Los bloqueantes son la confirmación de URL y overrides productivos y la recepción real de WhatsApp. La revisión final y la autorización del usuario habilitan la publicación. La nota del cierre sigue pendiente de confirmación de JM y queda fuera del gate de publicación.

## Publicación única

1. Volver a leer `origin/main` y los heads en el PR. Si alguno cambió, recomponer el árbol y repetir el quality gate, el smoke y las comprobaciones de SEO y contacto antes de continuar.
2. Preparar una única promoción del árbol validado sobre el `main` confirmado, respetando su protección. La promoción puede pasar por un PR de release desde un commit con ese árbol exacto. Verificar que su diff contra `main` coincide con la evidencia conjunta y que el commit que recibirá `main` permita el build de Pages. Los commits de QA llevan el prefijo `[CF-Pages-Skip]`. [Control de builds de Pages](https://developers.cloudflare.com/pages/configuration/git-integration/#skip-a-build)
3. Con autorización, aplicar los ajustes de Production aprobados y confirmar que estén disponibles al iniciar el build. Actualizar `main` una sola vez con el árbol verificado. El auto deploy actual inicia un único build desde esa actualización. Coordinar los PR apilados antes de la promoción para que la rama de producción reciba el conjunto en una sola operación.
4. En **Deployments**, verificar proyecto, entorno Production, SHA esperado, estado exitoso y diario de build. Ejecutar el smoke con `REQUIRE_SITEMAP=1` y `python3 scripts/check_release_seo.py https://jm-soluciones.pages.dev`. Confirmar las 12 URLs indexables, canonicales con el dominio público, sitemap y robots absolutos, y una URL inexistente con HTTP 404 y `noindex`. Verificar el destino y los mensajes de ambos accesos del hero y el footer. Registrar el ID desplegado y el resultado.
5. Si falla la disponibilidad, el SEO esencial o el contacto, detener la promoción comercial y activar el rollback autorizado.

## Rollback

En **Workers & Pages → jm-soluciones → Deployments → All deployments**, abrir el menú del despliegue exitoso registrado en el paso previo y seleccionar **Rollback to this deployment**. Confirmar el ID activo y repetir el smoke, la revisión de metadata y la comprobación del destino de WhatsApp. El rollback de Pages restaura el artefacto servido. Registrar por separado el SHA en Git, las variables de Production y cualquier reversión posterior que requiera autorización. [Rollback de Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/rollbacks/)

## Reproducción de la medición

Servir los dos builds estáticos con el mismo Nginx, Node y configuración pública de prueba. Ejecutar un perfil limpio de Chromium por toma y conservar la misma configuración de red, CPU y viewport. La evidencia incluye reportes Lighthouse por ejecución, sus versiones, métricas y solicitudes. La prueba Playwright compara las URLs de las imágenes ampliadas con las solicitudes iniciales y espera la respuesta de la imagen seleccionada tras abrir su lightbox.

```bash
CHROME_PATH=/ruta/a/chromium lighthouse http://127.0.0.1:PUERTO/ \
  --only-categories=performance --form-factor=mobile \
  --screenEmulation.width=390 --screenEmulation.height=844 \
  --screenEmulation.deviceScaleFactor=3 --screenEmulation.mobile=true \
  --throttling-method=devtools --throttling.requestLatencyMs=150 \
  --throttling.downloadThroughputKbps=1600 --throttling.uploadThroughputKbps=750 \
  --throttling.cpuSlowdownMultiplier=4 --chrome-flags="--headless --disable-dev-shm-usage" \
  --output=json --output-path=/ruta/a/evidencia.json
```
