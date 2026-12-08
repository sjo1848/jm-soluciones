# Lanzamiento comercial en Cloudflare Pages

Producción existente en [jm-soluciones.pages.dev](https://jm-soluciones.pages.dev/). El 7 de diciembre devolvió HTTP 200 por HTTPS con certificado válido y redirigió HTTP a HTTPS. La home, robots y ambos sitemaps respondieron. Canonical y sitemaps apuntaban a `http://localhost:4321`. Los enlaces de WhatsApp de la home apuntaban al número comercial configurado en el repositorio. La recepción se valida con el propietario.

Verificación mediante API de Pages:

- Repositorio `sjo1848/jm-soluciones`. Rama productiva `main`, despliegues automáticos habilitados y previews desactivados.
- Raíz `site`, build `npm run build`, salida `dist`. El entorno Production carecía de `PUBLIC_SITE_URL` y `NODE_VERSION` explícitos.
- Despliegue activo `5bffe993-e265-40c8-bb6c-67b298c6e102` desde `0a00f7f4473582f72d5d3b51142fb18b7e2585d4`. [Versión inmutable](https://5bffe993.jm-soluciones.pages.dev/).

## Antes de integrar

- En el proyecto existente, registrar ID, URL inmutable y commit del despliegue activo. Guardar esos datos y los ajustes previos para rollback.
- Reconfirmar la integración Git, los controles de rama y los ajustes de Production. Usar el proyecto Pages existente.
- Confirmar la referencia comercial y el WhatsApp. Asegurar que el proceso de build reciba `PUBLIC_SITE_URL=https://jm-soluciones.pages.dev`. Una variable del entorno de ejecución posterior al build no corrige artefactos estáticos.
- Verificar el candidato exacto de [PR #9](https://github.com/sjo1848/jm-soluciones/pull/9), `f5ea628`, sus checks y el diff contra `main`. Incorporar también el robots absoluto de la preparación de lanzamiento. Si las ramas cambian o se integran juntas, volver a validar la combinación.
- Ejecutar la instalación limpia, `npm run release:preflight`, los chequeos de integridad y galería y el smoke local. Construir con la URL pública y comprobar contenido de canonical, robots y sitemaps antes de publicar.

```bash
python3 scripts/check_release_seo.py https://jm-soluciones.pages.dev --dist site/dist
```

## Integración y publicación

1. Con autorización, aplicar primero la configuración productiva y coordinar la integración. Mientras el despliegue automático esté activo, el merge a `main` inicia un build productivo. Para publicar una sola vez, el responsable puede pausar el despliegue automático durante la integración y lanzar el build desde el commit final con la configuración confirmada.
2. Confirmar que Pages sirva el commit esperado. Registrar el SHA y el ID del despliegue.
3. Verificar HTTP a HTTPS, respuestas 200 de home, un servicio, una zona, robots y sitemaps. Confirmar canonical de cada página, una directiva absoluta `Sitemap` y todas las etiquetas `loc` bajo la URL pública.
4. Ejecutar `python3 scripts/check_release_seo.py https://jm-soluciones.pages.dev` sobre la URL pública.
5. En móvil y escritorio, abrir el CTA de portada, encabezado y orientador. Confirmar que el nombre y destino correspondan a JM, que el mensaje tenga el origen esperado y que el propietario pueda atender consultas. Registrar las pruebas sin guardar teléfonos de clientes ni enviar mensajes sin permiso.

## Rollback

Ante fallas de disponibilidad, SEO o contacto que impidan operar, seleccionar el último despliegue productivo aprobado en **Deployments** y ejecutar **Rollback to this deployment** con autorización. Confirmar que cambió el despliegue activo y repetir el smoke y la prueba de contacto. El rollback de Pages afecta el contenido servido. Registrar por separado el estado de `main` y de las variables, y coordinar su corrección antes de reactivar despliegues automáticos. Si la versión restaurada conserva URLs locales, suspender la promoción de la landing hasta corregirlas. [Rollbacks de Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/rollbacks/)
