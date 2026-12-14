# Cobre · Luz de borde a borde

13 de diciembre de 2026 · [Decisiones #27](https://github.com/sjo1848/jm-soluciones/issues/27) · [PR #28](https://github.com/sjo1848/jm-soluciones/pull/28) · [Referencia anterior](https://7fe2a481.jm-soluciones.pages.dev/)

## Tres encuadres

**[Eclipse](https://cobre-pr28.jm-soluciones.pages.dev/eclipse/)** abre la comparativa. La inscripción Gran Mendoza queda suspendida sobre un arco que se extiende de lado a lado. Un reflejo recorre el borde y responde al puntero. Su curva deja espacio para leer «Electricidad». Es mi recomendación para esta primera pantalla por el equilibrio entre gesto, título y acción.

**[Pliegue](https://cobre-pr28.jm-soluciones.pages.dev/pliegue/)** despliega dos superficies de cobre. La de arriba se pliega al mover la mano, la de abajo enmarca el texto con una intensidad menor. En vertical cambia la frecuencia de los pliegues. Es la alternativa con mayor presencia de la textura del metal.

**[Relieve](https://cobre-pr28.jm-soluciones.pages.dev/relieve/)** sitúa la tipografía y las acciones arriba. Los distintos planos de cordillera atraviesan la parte inferior. Los estratos más cercanos se desplazan a otra velocidad. Conecta con Mendoza y con el trazo del cierre. El paisaje es abstracto.

## Referencia y decisiones

En [GPT-6.3 Astra](https://openai.com/index/introducing-gpt-6-3-astra/) inspeccioné el marcado, los estilos públicos y la imagen social. Hay tres lienzos superpuestos, máscara de luz, texto posicionado por la altura del área visual y desplazamiento vinculado al scroll. La sesión de navegador anterior recibió un 403. No atribuyo a la referencia velocidades ni respuestas al cursor que no pude medir.

En JM la superficie cubre el ancho de ventana y tiene una altura mínima de 100svh. Se permite crecer con texto ampliado. La cabecera inicial es transparente. Los enlaces de presupuesto y WhatsApp siguen disponibles en el centro y el acceso flotante de escritorio reaparece al desplazarse. La foto inicial empieza al terminar la primera pantalla. Es el principal costo comercial a evaluar frente a la versión anterior. En escritorio hay un acceso a trabajos en la parte inferior y en móvil siguen disponibles el desplazamiento y el menú.

Se conservan el texto HTML, Manrope y la navegación nativa. Se puede pausar, continuar, repetir y explorar con puntero, tacto y flechas. El desplazamiento de las capas depende de la compatibilidad con animation-timeline. Con movimiento reducido se conserva el fondo fijo. Hay tres respaldos WebP horizontales y tres verticales, de los que el navegador selecciona uno por obra y orientación.

## Pruebas y reproducción

El montaje de [la vista previa](optica.md#reproducción-independiente-de-producción) sigue aislado de la compilación habitual. El script de pruebas ahora mide 17 tamaños por obra, la anchura de la superficie, la posición de la primera fotografía y la separación entre selector y acciones. El renderizado WebGL se comprueba por separado de los respaldos estáticos.

En Pliegue y Relieve se limita el lado mayor a 1920 px. Tras tres intervalos de cuadro superiores a 40 ms se reduce a 840 px y se simplifica la geometría. La secuencia inicial dura 4,9 segundos activos y el dibujo se suspende al ocultar la página, al abrir el presupuesto o al salir del área visible. Los intervalos de requestAnimationFrame medidos localmente orientan la comparación entre iteraciones. No predicen la cadencia en teléfonos físicos. La prueba comercial y la revisión en dispositivos físicos siguen pendientes.

### Mediciones del prototipo

En Chromium a 1440 × 900 se tomaron intervalos de requestAnimationFrame durante unos 2,1 segundos por obra. Al ampliar la superficie se observaron medianas de 50 a 67 ms. Con composición alfa, menos muestras en equipos lentos y límite adaptativo, una nueva pasada dio aproximadamente 33 ms de mediana en cada obra. Hubo cuadros más lentos. El promedio de cuadros por segundo durante esas ventanas quedó entre 22 y 30. El resultado no equivale a 60 FPS estables.

Se tomaron 27 fondos en Chromium a 320 × 568, 390 × 844 y 1440 × 900. Para cada escena se capturó la animación, el puntero desplazado y el respaldo estático. Se ocultó el color de las letras conservando las sombras suaves de fondo. Para «Electricidad» se midió la luminancia en los píxeles de las letras con una máscara separada, porque la caja de línea incluye 54 px vacíos sobre la tinta a 1440. El mínimo observado bajo las letras fue 11,2 a 1. En los rectángulos del resto del título, ciudad, descripción, enlaces secundarios, navegación de escritorio y selector, el mínimo fue 5,0 a 1. Son muestras puntuales, sin garantía para todos los cuadros y ajustes de pantalla.

## Nitidez de Eclipse

El 14 de diciembre se corrigió un defecto que pudimos reproducir en Chromium en la [versión anterior](https://6ddc9fec.jm-soluciones.pages.dev/eclipse/). A 1920 × 1080, el lienzo pasó de 1920 a 840 px durante los primeros cuadros. La curva quedaba escalonada y los puntos se veían cuadrados. Falta confirmar si coincide con lo observado en el dispositivo del usuario.

[Eclipse](https://cobre-pr28.jm-soluciones.pages.dev/eclipse/) ahora dibuja una curva cuadrática continua en Canvas 2D. Se genera al cambiar el tamaño y el reflejo se desplaza sobre esa misma curva. El polvo en primer plano se mueve de forma independiente. Se renovaron los respaldos WebP horizontal y vertical. La escena puede funcionar con WebGL desactivado.

En la captura local de 1920 × 1080 con densidad 2, el lienzo mantuvo 3015 px durante 16 cuadros, incluidos los márgenes para el movimiento. El ensayo de scripts/optica-qa.js a 1440 × 900 exige una resolución al menos igual al ancho CSS, estabilidad al arrastrar y menos de 1,5 px de desviación vertical del centro del destello.
