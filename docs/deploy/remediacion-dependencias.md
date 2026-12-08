# Exposición y remediación de dependencias

Seguimiento del [issue #10](https://github.com/sjo1848/jm-soluciones/issues/10).

## 1. Aviso crítico de Astro

El aviso de procesamiento de imágenes requiere que Astro optimice una imagen AVIF no confiable. Producción en Cloudflare Pages sirve `site/dist`, construido con imágenes versionadas. Se verificó que `/_image`, `/_server-islands/` y `/api/` devolvían 404. En el repositorio no se identificó adaptador SSR ni función que reciba imágenes de visitantes. La evaluación es de configuración y superficie publicada. [Aviso GHSA-26w7-cxv4-gfx2](https://github.com/advisories/GHSA-26w7-cxv4-gfx2)

La exposición relevante para este aviso se concentra en build o desarrollo si se introducen imágenes de terceros sin revisión. Mantener la publicación en salida estática y el servidor de desarrollo fuera de Internet.

## 2. Avisos de herramientas de build y desarrollo

El inventario original del issue #10 registró 26 avisos. Las herramientas de build y sus dependencias no forman parte del servidor de producción de Pages. Los avisos de servidor de desarrollo y SSR deben evaluarse según esas superficies. La revisión del artefacto y del sitio público no identificó esas rutas.

La propuesta actualiza Astro a 7.4.14 con Sharp 0.35.6, unifica Vite en 8.4.1 y elimina la copia de esbuild del lockfile. También actualiza las integraciones de Astro, Tailwind y Vitest, y usa Node 24 en Docker y CI. El archivo `site/.node-version` fija la versión validada para el build en Pages. La auditoría del lockfile terminó con cero avisos conocidos.

## Validación y publicación

Ejecutar el quality gate y revisar el artefacto visual de CI. Verificar que Pages conserva `site` como raíz y toma Node 24 del archivo de versión o de una variable explícita compatible. Coordinar el release de esta actualización en su propio PR. Mantener `PUBLIC_SITE_URL` de producción al construir y repetir las comprobaciones de SEO y WhatsApp después de una integración autorizada.
