# Cobre · Tipografía del 13 de diciembre de 2026

[Comparar en escritorio y móvil](https://cobre-pr28.jm-soluciones.pages.dev/tipografia/) · [PR #28](https://github.com/sjo1848/jm-soluciones/pull/28) · [Decisiones #27](https://github.com/sjo1848/jm-soluciones/issues/27)

## Decisión para evaluar

Usar [Manrope](https://fontsource.org/fonts/manrope) recta en todo el sitio. La curva de la «a» y los trazos rectos de la «l» y la «i» repiten el contraste del monograma sin alterar el dibujo de JM. El cobre subraya «Electricidad». Antes destacaba «y obras» y daba más peso visual al último servicio. La composición equilibrada deja juntos «comercios y obras» sin insertar saltos manuales. Si se cambia el título por configuración, conserva el texto completo.

## Alternativas

El comparador reúne 56 capturas en Chromium con movimiento reducido. Dos tamaños (390 × 844 y 1440 × 900), cuatro escenas (inicio, instalaciones, Luján de Cuyo y primer paso del presupuesto), seis familias y la versión 0a6edc2. Las alternativas son ensayos CSS sobre el mismo contenido. Solo Manrope se integra en el producto. El comparador vive aparte, exclusivamente en la vista previa.

| Familia | WOFF2 latino en bytes | Peso de título y acento | Evaluación visual |
| --- | ---: | --- | --- |
| Manrope | 24.532 | 475 y 575 | Buen equilibrio entre firma, foto y lectura de párrafos |
| [Geist](https://vercel.com/font) | 29.400 | 440 y 540 | Segunda opción por su precisión en controles. En portada evoca más una interfaz de software |
| [Sora](https://fontsource.org/fonts/sora) | 33.652 | 400 y 500 | Geometría marcada. Para darle aire se ensayó 9,1 vw en móvil |
| [Public Sans](https://public-sans.digital.gov/) | 26.832 | 445 y 545 | Discreta en formularios, menos distintiva junto al monograma |
| [Bricolage Grotesque](https://fontsource.org/fonts/bricolage-grotesque) | 41.248 | 465 y 565 | Expresiva, compite con la firma |
| DM Sans recta | 36.932 | 470 y 570 | Control para evaluar cuánto aporta cambiar la familia |
| DM Sans y Newsreader | 61.272 | 450 y 400 cursiva | Referencia anterior |

## Sistema y pruebas

- Archivo sin modificar de @fontsource-variable/manrope 5.3.2, latin-wght-normal, eje 200–800, licencia OFL 1.1 incluida. Precarga local y swap con Arial y sans-serif de respaldo. La portada baja de dos recursos a uno, 36.740 bytes menos en frío. El ahorro en bytes no equivale a una mejora medida del tiempo de carga.
- Portada a 5 vw con máximo de 86 px en escritorio grande y 9,65 vw entre 32 y 58 px en móvil. Interlineado 1,06 y espaciado −0,044 em. Secciones y fichas a 525 con 1,09 y −0,038 em. Cuerpo a 450 con interlineado base 1,5 y espaciado natural. Presupuesto a 650 para títulos y 575 para opciones. Se conserva «Contanos qué proyecto tenés en mente».
- Chromium recorrió las 12 rutas a 320, 360, 390, 430, 768, 1024, 1280 y 1440 px. Sin desborde horizontal de página. Se comprobaron estilos rectos y familia en encabezados, párrafos, botones, navegación y llamados a la acción. En 320 × 568 la primera prueba separó los enlaces en dos filas. Con 10 px entre enlaces la foto comienza en 481 px en vez de 541. A 390 comienza en 553 frente a 554 del original. A 1440 se mantiene en 576.
- La selección estética es criterio de diseño. Queda observar lectura en dispositivos físicos. No se infieren cambios de conversión.
