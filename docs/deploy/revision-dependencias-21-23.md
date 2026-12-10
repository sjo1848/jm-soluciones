# Revisión de dependencias previa a publicación

**10 de diciembre de 2026.** Los cuatro registros moderados de npm corresponden a una cadena de compilación compartida por producción, PR #21 y PR #23. No se identificó una ruta de entrada desde las peticiones públicas a esa cadena. Se conserva el lockfile y se documenta el riesgo residual de compilación.

## Evidencia reproducible

Se ejecutaron `npm audit --json`, `npm audit --omit=dev --json` y `npm explain` con Node 24.18.0 y npm 12.0.2. Las auditorías de los tres SHA se ejecutaron el mismo día contra el mismo registro npm. Los tres lockfiles tienen SHA-256 `c1a671941848380ef48d7a4ce5bbec23d83ab388e1c0cda3e0cd51f688911704`. Cada auditoría informó cuatro registros moderados y cero altos o críticos. Los JSON completos y las cuatro salidas `npm explain` se adjuntan al paquete de evidencia.

| Ref | SHA de referencia | Auditoría completa | Con `--omit=dev` |
| --- | --- | ---: | ---: |
| Producción | `82531884cdc43c7c99d6074750bcc940f049dd1a` | 4 moderados | 4 moderados |
| PR #21 | `ffa99686d087b429aacb981bd10cc0e46dbc4359` | 4 moderados | 4 moderados |
| PR #23, sitio revisado | `48e4e2625c81f1ac5739ac25ea10c16932893a9b` | 4 moderados | 4 moderados |

La ruta instalada es `astro@7.4.14 → svgo@4.1.0 → css-what@7.0.0`, con otra referencia desde `svgo → css-select@6.0.0 → css-what@7.0.0`. Astro se declara en `dependencies` para poder construir el sitio, por lo que sigue apareciendo al omitir dependencias de desarrollo. El aviso directo corresponde a `css-what`. Astro, SVGO y css-select aparecen por propagación.

| Aviso directo | Comportamiento afectado | Impacto en este proyecto |
| --- | --- | --- |
| CVE-2026-141401 | Delimitadores de selectores admitidos y reemitidos por el parser, con posible inyección de CSS en consumidores que serializan selectores no confiables. | No se observó un consumidor público que reciba selectores de usuarios. [GHSA-4x64-245j-54h4](https://github.com/advisories/GHSA-4x64-245j-54h4) |
| CVE-2026-141400 | Agotamiento de pila en el parser con selectores muy anidados. | El proceso de build podría fallar si se incorpora un recurso controlado por un tercero que alcance el parser. [GHSA-2xp8-p559-r942](https://github.com/advisories/GHSA-2xp8-p559-r942) |
| CVE-2026-141399 | Agotamiento de pila al serializar selectores muy anidados. | El riesgo se limita al proceso que serialice esa entrada durante compilación o desarrollo. [GHSA-9j36-46c5-8qff](https://github.com/advisories/GHSA-9j36-46c5-8qff) |

## Alcance y decisión técnica

1. El optimizador de Astro carga SVGO al transformar SVG. El sitio usa recursos de Git, SVG inline en sus componentes y SVG públicos estáticos. El asistente genera la consulta en el navegador. Los datos del usuario, el tema y los parámetros de campaña no se entregan al compilador ni a SVGO. [Configuración de Astro](../../site/astro.config.mjs) · [Hero](../../site/src/components/sections/Hero.astro) · [Galería](../../site/src/components/sections/Gallery.astro).
2. Pages sirve solo `site/dist`. El build confirma salida estática, no se incluyen paquetes Node, mapas de código, Worker ni código de SVGO o css-what en el JavaScript servido. La configuración del proyecto desactiva los previews. El riesgo restante está al construir cambios que introduzcan SVG o selectores no confiables, incluyendo pruebas de ramas y desarrollo local. Se conserva la revisión de esos insumos antes de publicarlos.
3. `css-what@8.1.0` corrige los avisos. La distribución publicada de SVG Optimizer 4.1.0 y css-select 6.0.0 requiere `css-what ^7.0.0`. Astro 7.4.14 requiere SVGO `^4.1.0`. La propuesta automática de npm retrocede Astro a 5.15.9. Forzar otra versión mayor a través de un override sale de los rangos declarados y aporta riesgo de compatibilidad al compilador. Se difiere el cambio a una actualización compatible de la cadena. Reevaluar antes de habilitar recursos SVG de usuarios, compilación con insumos externos o renderizado de servidor.
