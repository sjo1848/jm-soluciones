# Cobre · candidato de identidad para JM

[Decisiones de producto #27](https://github.com/sjo1848/jm-soluciones/issues/27) · [Referencia técnica #25](https://github.com/sjo1848/jm-soluciones/pull/25) · [Alternativas estudiadas #26](https://github.com/sjo1848/jm-soluciones/pull/26)

## Idea y recorrido

JM aparece como una firma de cobre. Dos trazos de cobre se abren en hebras y un pulso de luz recorre las iniciales. La línea regresa al cierre como un relieve inspirado en la cordillera. Es una interpretación gráfica de la marca. Las fotos muestran trabajos de JM y llevan pies tomados del catálogo. No se atribuye a las imágenes una relación de antes y después.

La primera composición superponía la propuesta comercial a un local terminado. La línea LED competía con las letras y se perdía el detalle de los colgantes al oscurecer la foto. En la versión elegida cada parte ocupa su espacio. Desde la primera pantalla se puede pedir presupuesto, ver servicios o ir directamente a WhatsApp, sin esperar el dibujo.

- **Firma.** Dos capas de Canvas. La primera proyecta 46 hebras sobre el mismo dibujo que usan la cabecera y el SVG inicial. La segunda desplaza un punto de luz durante 2,45 segundos. La firma admite repetición con el botón Encender, teclado o toque sobre el dibujo. La perspectiva responde al puntero. No hay sonido, reproductor de video, temporizador permanente ni dependencia gráfica.
- **Portada fotográfica.** La foto del local aparece a continuación, con un acercamiento que se deshace al recorrer la página. Las flechas y el gesto horizontal sobre la foto permiten consultar trabajo en seco, tablero y canalización. Solo se solicita la siguiente versión de portada al elegirla. Una miniatura del mismo trabajo puede estar presente en la galería. Si falla la descarga se conserva la foto anterior. El texto y las acciones no se mueven.
- **Servicios.** En escritorio el catálogo cambia la foto según el servicio bajo el puntero o con foco. En móvil se priorizan los enlaces y se muestra al instalador en obra. Se conservan la guía adaptativa, las cuatro fichas y la vía de orientación.
- **Trabajos y cobertura.** Galería de 24 imágenes con ritmo asimétrico, filtros y ampliación. Las seis zonas siguen siendo enlaces a páginas independientes. El cierre mantiene literalmente «Contanos qué proyecto tenés en mente» y el origen final.
- **Accesibilidad.** Con movimiento reducido se mantiene la firma estática, se omiten reproducción y transformaciones y las fotos cambian sin transición. Sin JS se conserva el trazo SVG, la primera foto, el contenido, los enlaces directos de contacto, las fichas y todas las imágenes de la galería. La guía interactiva requiere JS. Los efectos vinculados al recorrido son mejoras progresivas en navegadores compatibles.

## Revisión de la portada · 12 de diciembre de 2026

La onda cursiva de e55043e permitía leer una sola letra. Se separaron el gancho de la J y los apoyos de la M. La cabecera usa la misma geometría sin textura. El pulso y el cobre toman las dimensiones del SVG para que coincidan incluso al redimensionar. Se redujeron la inclinación y el acercamiento de la primera foto. El encuadre de las luminarias pertenece a esa foto, incluso al regresar por la flecha anterior.

En Chromium a 390 × 844, el botón de presupuesto subió de 580 a 434 px y la foto de 712 a 554 px desde el borde superior. Un primer ensayo la situaba a 593 px y dejaba un colgante fuera. A 1440 × 900 la foto pasó de 747 a 576 px. Son mediciones de composición, sin inferencia sobre ventas o reconocimiento de marca.

El gesto táctil exige 48 px y una distancia horizontal mayor al doble de la vertical. Se excluyen los bordes y el gesto con varios dedos. Los eventos pasivos dejan disponible el desplazamiento nativo. El control automatizado usa eventos táctiles de Chromium, recorre dos sentidos y verifica que un movimiento vertical desplaza la página conservando la foto.

## Investigación y decisiones

La [presentación de GPT‑6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/) utiliza una portada con tres superficies de dibujo, un índice de secciones, comparaciones, demostraciones, una reconstrucción interactiva de tenis con controles de trayectoria y sonido, testimonios y secciones de disponibilidad. La [presentación de GPT‑6 Astra](https://openai.com/index/gpt-6-astra/) describe una espiral luminosa con rotación por arrastre y teclado. Se inspeccionaron el contenido y el marcado público de ambas referencias y el póster de la segunda. El navegador de pruebas recibió una comprobación de acceso al intentar reproducir las páginas. No se verificó su animación en vivo. El código, la geometría y los materiales de JM son propios.

De [Apple](https://www.apple.com/airpods-pro/) interesa el paso del detalle al uso real. De [Vibia](https://vibia.com/en/int), el modo de presentar las luminarias mediante el ambiente resultante. Para JM, el paso de la firma a la foto y la correspondencia entre tarea y ejecución evitan una demostración tecnológica independiente de la consulta. Se ensayó también un montaje de imágenes fijas. Se excluyó de la web tras priorizar gráficos interactivos. No se usó material sintético como evidencia.

Las fuentes locales son DM Sans variable y Newsreader cursiva de peso 400, con las licencias de sus autores en site/public/fonts. Se usa una versión de alcance latino. La primera iteración redibujaba las hebras en cada cuadro. El candidato reutiliza el cobre y limita la resolución del halo. La animación se detiene fuera de vista y al abrir la guía. No se modifica el desplazamiento nativo del visitante.

## Cómo evaluar

Desde site, instalar con npm ci y ejecutar npm run dev. Probar también con la compilación estática, en tema claro y oscuro, con movimiento reducido y sin JS. El control del repositorio incluye scripts/hero_photos_qa.mjs y scripts/visual_snapshots.mjs. El asistente usa su batería específica. Ejecutar además scripts/check_gallery_assets.sh en modo estricto.

1. Reconocer actividad, marca y zona sin desplazarse. Activar Encender con teclado y cambiar la preferencia de movimiento en ejecución.
2. Ver las cuatro fotos. Ir desde la portada a una consulta de tablero, elegir Godoy Cruz y revisar el mensaje. Probar también el acceso directo sin enviar mensajes.
3. Probar una falla, ampliar una foto de obra en seco, volver con Escape y abrir la ficha local. Revisar el cierre y el foco con el teclado.
4. Comprobar en un teléfono físico y con lector de pantalla. Antes de publicar confirmar uso destacado de imágenes con personas, datos comerciales y recepción real de WhatsApp con autorización de envío.

No hay resultados de contratación atribuibles al candidato. El seguimiento de consultas calificadas, presupuestos aceptados y cobros se mantiene en [la guía comercial](../operacion/metricas/README.md). El lanzamiento requiere autorización expresa.

## Extensión al recorrido completo · 2026-12-12

Se conservan la firma de inicio, la secuencia de cinco pasos del presupuesto, los temas y el cierre. Repetir el encendido en cada ficha habría demorado la consulta visual de los detalles.

- Las cuatro fichas priorizan la foto propia del servicio y el presupuesto. El alcance se lee por tareas. En la ficha de obras a 390 × 844, la imagen empieza a 528 px frente a unos 922 px en la captura anterior. El archivo solicitado se adapta al ancho.
- Las seis localidades comparten el relieve de cobre del cierre. No se asignan fotos a ubicaciones sin evidencia. El enlace superior vuelve a la sección pertinente. La página 404 ofrece volver al inicio o consultar directamente.
- Al pasar desde una zona a un servicio del mismo origen, la guía sugiere la ubicación a partir de la ruta de procedencia que comparte el navegador. No se guarda ni se salta el paso de confirmación. Si la ruta no está disponible, se mantiene la selección manual. La prueba recorre Godoy Cruz, Tableros, cambia la zona a Guaymallén y verifica el mensaje sin enviarlo.
- Un visor reemplaza los 24 diálogos. Permite recorrer la categoría completa, incluso con la grilla contraída. Admite flechas, deslizamiento táctil, apertura del original y Escape. Con teclado, Ver más fotos enfoca la primera obra revelada. Sin JavaScript se conservan las 24 imágenes y enlaces directos. La portada pasa de 134599 a 106982 bytes de HTML sin comprimir en el build local. Esta cifra no incluye CSS, JavaScript ni imágenes.
- El menú móvil, las zonas y el pie amplían las áreas de interacción. Se reserva espacio al enfocar sobre la barra inferior. Se controlaron 12 páginas a 320, 390, 768, 910 y 1440 px en Chromium, comprobando ancho del documento y posición del título respecto del encabezado fijo. Sigue pendiente la revisión en dispositivo físico y con lector de pantalla.
