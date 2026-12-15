# Tres estudios de luz para Cobre

> Estudio inicial archivado en [esta vista fija](https://7fe2a481.jm-soluciones.pages.dev/). Para el estado actual y las pruebas de pantalla completa ver [Luz de borde a borde](pantalla-completa.md).


13 de diciembre de 2026 · [#27](https://github.com/sjo1848/jm-soluciones/issues/27) · [PR #28](https://github.com/sjo1848/jm-soluciones/pull/28)

## Criterio

La cabecera ya identifica a JM. El espacio junto al título permite mostrar cómo cambia la percepción de una forma al cambiar la luz. Las tres obras se programaron desde cero. Se mantienen Manrope, la paleta y las fotografías de JM. Las obras son abstracciones y no documentan trabajos.

- [Pliegue](https://7fe2a481.jm-soluciones.pages.dev/pliegue/) recorre una superficie de 78 líneas que gira sobre sí misma. La torsión expone caras distintas a la luz al mover el puntero. Es mi preferida por la continuidad entre los tonos de cobre y la iluminación de la foto de portada.
- [Eclipse](https://7fe2a481.jm-soluciones.pages.dev/eclipse/) mueve la luz sobre un borde y oculta parte de un disco inclinado. La inclinación y la posición del brillo responden al gesto. Es la más cercana al lenguaje astronómico de las referencias, con el riesgo de que se recuerde más el espacio que el oficio.
- [Relieve](https://7fe2a481.jm-soluciones.pages.dev/relieve/) separa 86 curvas por profundidad. Una franja iluminada viaja sobre los pliegues. El desplazamiento relativo recuerda a la cordillera y al trazo del cierre. Es una interpretación libre, sin datos topográficos.

En [Astra 6.3](https://openai.com/index/introducing-gpt-6-3-astra/) observé la concentración de luz sobre un arco en la imagen social y tres lienzos bajo los textos del encabezado. En [Astra 6](https://openai.com/index/gpt-6-astra/) observé una espiral luminosa sobre negro en el póster y un control de rotación por arrastre y flechas en el marcado. El navegador interactivo recibió HTTP 403 en ambos sitios. No pude medir sus tiempos ni confirmar cómo renderizan cada capa. No se distribuyen sus archivos, código ni imágenes.

## Funcionamiento y límites

WebGL 2 proyecta curvas y partículas con mezcla aditiva. Se descartó la primera versión de partículas para las tres piezas porque diluía los contornos. La animación inicial dura 4,6 segundos de actividad. Se puede pausar, continuar, tocar para repetir o usar las flechas con el foco en la obra. Se conserva el desplazamiento vertical táctil. Al ocultar la página, salir de pantalla o abrir el presupuesto se suspende el dibujo. Sin WebGL, con movimiento reducido o sin JavaScript queda una captura de la geometría generada en el navegador.

Después de cuatro intervalos de cuadro superiores a 40 ms se reducen la resolución máxima de 1200 a 640 px y el muestreo. Prueba breve con Chromium local a 1440 × 900 durante aproximadamente 2,1 s por obra. Medianas de intervalo de requestAnimationFrame cercanas a 33 ms en las tres tras ajustar el presupuesto. En una iteración previa se midieron 67, 33 y 33 ms, respectivamente. Es una medición local de cadencia, sin garantía de rendimiento en otros dispositivos. Los respaldos WebP pesan entre 67 y 127 kB y se carga el de la obra actual.

El selector de obras pertenece a la evaluación. En 390 × 844 la fotografía empieza a 644 px frente a los 553 del candidato anterior. A 1440 × 900 permanece en 576. Al seleccionar una obra conviene retirar el selector y recuperar espacio móvil. Queda evaluar la respuesta en teléfonos físicos.

## Reproducción independiente de producción

El estudio sustituye el bloque de firma y su módulo solamente en una copia del HTML compilado para la vista previa. Si cambia el marcado de Astro se debe revisar el ensamblado. El build de entrega y la CI normal conservan la versión aprobada para comparación. La prueba adicional se ejecuta sobre la vista que contiene los estudios.

Desde la raíz, con las dependencias instaladas y una carpeta de destino nueva, ejecutar en dos terminales.

```sh
(cd site && PUBLIC_SITE_URL=https://cobre-pr28.jm-soluciones.pages.dev npm run build)
python3 scripts/optica/preview.py /tmp/cobre-optica site/dist
python3 -m http.server 4935 --bind 127.0.0.1 --directory /tmp/cobre-optica
```

```sh
playwright-cli open http://127.0.0.1:4935/
playwright-cli run-code "$(cat scripts/optica-qa.js)"
```

La [selección eléctrica](luz-electrica.md) reemplaza el ensayo original. La prueba actual comprueba movimiento, teclado, presupuesto, alternativa estática y transición a la foto en las cinco obras. Revisa geometría en 17 tamaños. No envía mensajes.
