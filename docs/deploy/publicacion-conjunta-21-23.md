# Publicación conjunta de los PR #21 y #23

La aprobación tiene que identificar el SHA y el árbol completo registrados en el [PR #23](https://github.com/sjo1848/jm-soluciones/pull/23), que contiene el [PR #21](https://github.com/sjo1848/jm-soluciones/pull/21). Durante la preparación ambos permanecen en borrador. Este procedimiento se ejecuta únicamente con autorización expresa.

## Estado comprobado al 10 de diciembre de 2026

| Componente | Valor observado |
| --- | --- |
| GitHub | `main` en `82531884cdc43c7c99d6074750bcc940f049dd1a`. Admite squash. La lectura no mostró protección ni reglas activas para esa rama. |
| Base de la pila | PR #21 en `ffa99686d087b429aacb981bd10cc0e46dbc4359`, árbol `8b1143cc4910eae7dc6cc74bb322c1c82fca0ad3`. El PR #23 contiene ese commit. |
| Sitio de la pila validado | El SHA funcional `48e4e2625c81f1ac5739ac25ea10c16932893a9b` tiene árbol de sitio `a1d954d247a4d6380b3d297af1ef354ebd936f5a`. Usar el SHA y el árbol completos del último candidato recogido en el PR #23 para la autorización. |
| Cloudflare Pages | Proyecto existente `jm-soluciones` conectado a `main`. Auto deploy de Production habilitado y previews desactivadas. Raíz `site`, comando `npm run build`, salida `dist`. |
| Despliegue activo | ID `8612a4c6-eb48-4c52-ac1d-8f415c5763fc`, exitoso, SHA `82531884cdc43c7c99d6074750bcc940f049dd1a`. [URL inmutable observada](https://8612a4c6.jm-soluciones.pages.dev/). |
| Variables y herramientas | `PUBLIC_SITE_URL=https://jm-soluciones.pages.dev`. `NODE_VERSION` ausente. El log del despliegue activo confirma que `site/.node-version` resuelve Node 24.23.0. Sin overrides públicos de contacto ni copy/SEO observados. |
| HTTP público | HTTPS, 12 rutas canónicas en el despliegue activo y 404 real. El nuevo candidato genera 11 canónicas y consolida Capital en Ciudad. |

## Antes de publicar

1. Confirmar en un celular físico la portada, galería, formulario, revisión y apertura de WhatsApp. Registrar modelo/navegador, fecha y resultado. JM confirma recepción de la consulta identificada como prueba en su cuenta comercial. Registrar solamente el resultado y la confirmación. La prueba con 3–5 personas es opcional para aprendizaje comercial.
2. Consultar Search Console si hay acceso. Si muestra Capital como destino preferido o con tráfico significativo, detener la consolidación y revisar el candidato. Si no hay acceso, registrar como desconocida la indexación y preferencia de Google y dejar explícito el riesgo SEO del 301 en la autorización.
3. Volver a leer GitHub y Cloudflare. Confirmar identidad del proyecto, rama, build, Node, URL pública, contacto y política de previews. Si difieren de los valores verificados, resolver la discrepancia antes de integrar. Guardar el ID y la URL inmutable del despliegue exitoso de Production activo en ese momento. Ese es el destino de rollback, aunque difiera del documentado arriba.
4. Cargar `EXPECTED_MAIN`, `APPROVED_SHA` y `APPROVED_TREE` con los valores de la revisión autorizada. Confirmar que el SHA aprobado tiene CI verde y contiene ambos PR. Verificar que el `main` actual todavía sea ancestro del candidato. Ante divergencia, recomponer, verificar el árbol resultante y renovar la aprobación. Ejecutar el quality gate de repo, el gate SEO sobre `dist` y su modo HTTP con Wrangler Pages local. [Revisión de dependencias](revision-dependencias-21-23.md).

   ```bash
   git fetch origin main ticket/20-hero-orientador ticket/22-seo-medicion
   test "$(git rev-parse origin/main)" = "$EXPECTED_MAIN"
   git merge-base --is-ancestor origin/main "$APPROVED_SHA"
   git merge-base --is-ancestor origin/ticket/20-hero-orientador "$APPROVED_SHA"
   test "$(git rev-parse origin/ticket/22-seo-medicion)" = "$APPROVED_SHA"
   test "$(git rev-parse "$APPROVED_SHA^{tree}")" = "$APPROVED_TREE"
   ```

## Una sola actualización de main

1. Con autorización, cambiar la base del PR #23 a `main` y conservar ambas ramas. Revisar que su diff incluya toda la pila exacta y que el árbol de integración de GitHub coincida con `APPROVED_TREE`. Requerir CI en verde para esa revisión y verificar que nadie movió `main` ni el head entre la lectura y la actualización.
2. Integrar únicamente el PR #23 con un squash y un mensaje de publicación que carezca de marcas de omisión de Cloudflare. Los commits de preparación usan `[CF-Pages-Skip]`. Revisar el título y mensaje del squash antes de confirmar. Usar el SHA aprobado como restricción al integrar. Evitar integrar el #21 por separado y conservar su rama hasta que la base del #23 haya cambiado. [Omisión de builds en Pages](https://developers.cloudflare.com/pages/configuration/git-integration/#skip-a-build).
3. Registrar el nuevo SHA de `main` y comprobar que su árbol sea exactamente `APPROVED_TREE`. Cloudflare debe emitir un único build automático para Production cuyo commit coincida con ese SHA. Verificar estado, entorno, tiempo, versión efectiva de Node y nuevo ID. Registrar el #21 como incorporado por la publicación conjunta después de verificar el despliegue.
4. Ejecutar el gate público y smoke siguientes. Confirmar los once HTTP 200, canonical, Open Graph, grafo Electrician, robots, sitemap, 404 con noindex y los 301 de `/zona/capital` y `/zona/capital/` a `/zona/ciudad/`, sin bucles y con `theme` y campaña preservados. Comprobar manualmente hero, pausa, galería, asistente, preselección Ciudad, navegación responsive, foco, WhatsApp directo y consulta generada. Registrar resultado antes de iniciar captación.

   ```bash
   python3 scripts/check_release_seo.py https://jm-soluciones.pages.dev
   REQUIRE_SITEMAP=1 scripts/smoke_http_check.sh https://jm-soluciones.pages.dev
   ```

El [inventario ejecutable](../../scripts/check_release_seo.py) abarca la portada, las fichas de obras, tableros, instalaciones y fallas, más Ciudad, Godoy Cruz, Guaymallén, Las Heras, Luján de Cuyo y Chacras de Coria.

## Rollback

1. Ante caída, discrepancia de árbol, fallas críticas de contacto, 404 o 301 incorrecto, detener la activación. En **Workers & Pages → jm-soluciones → Deployments → All deployments**, elegir **Rollback to this deployment** para el ID de Production capturado inmediatamente antes de publicar. Registrar el ID restaurado y verificar que el dominio público vuelva a servir su contenido. [Rollback en Cloudflare Pages](https://developers.cloudflare.com/pages/configuration/rollbacks/).
2. Verificar contra el inventario previo. La versión anterior sirve 12 rutas, incluido Capital, y el gate nuevo de 11 rutas no aplica a ese artefacto. Comprobar homepage, teléfonos, galería, canonical, sitemap y un 404 con un cliente sin caché. Algunos clientes pueden retener el 301; validar nuevamente con un perfil limpio antes de diagnosticar el resultado público.
3. El rollback de Pages mueve el artefacto servido. `main` conserva el commit de publicación hasta una reversión Git autorizada. Si se autoriza alinear Git con el rollback ya efectivo, revertir el único squash en un PR y usar una marca de omisión en el commit final de reversión para evitar un segundo deploy. Verificar que el árbol de esa reversión sea el anterior y registrar por separado Git, Pages y cualquier variable que se hubiera autorizado cambiar.
