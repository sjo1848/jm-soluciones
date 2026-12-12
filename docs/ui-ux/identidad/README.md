# JM Soluciones Eléctricas · Tres direcciones de identidad

[Dirección unificada y auditoría de paridad](DIRECCION.md) · [Seguimiento central #27](https://github.com/sjo1848/jm-soluciones/issues/27)

Revisión del 11 de diciembre de 2026 para [#19](https://github.com/sjo1848/jm-soluciones/issues/19). Propuesta para evaluar, sin despliegue. Recomiendo **A · Oficio** como dirección general. **B · Taller** merece una prueba específica con quienes buscan una reparación. **C · Luz** es la apuesta más especializada.

![Comparación de las tres portadas de escritorio](evidencia/1360.jpg)
![Comparación de las tres portadas móviles](evidencia/390.jpg)

## Cómo recorrerlas

Con Node 24 y Python 3, desde la raíz del repositorio, ejecutar `python3 docs/ui-ux/identidad/preparar.py`. Abrir `output/identidad-jm/index.html` en un navegador. El HTML generado reúne fuentes, fotos y contenido. La barra superior cambia de propuesta y explica el criterio. No pertenece a la marca. Teléfono y WhatsApp son reales. El formulario arma un mensaje localmente antes de abrir WhatsApp.

| Capturas completas | Escritorio | Móvil |
| --- | --- | --- |
| [Publicada](https://jm-soluciones.pages.dev/) | [1320](evidencia/live.jpg) | [390, portada](evidencia/livem.jpg) |
| [PR #25](https://github.com/sjo1848/jm-soluciones/pull/25) | [1320](evidencia/ultimo1320.jpg) | [390](evidencia/ultimo390.jpg) |
| A · Oficio | [1360](evidencia/a1360.jpg) | [390](evidencia/a390.jpg) |
| B · Taller | [1360](evidencia/b1360.jpg) | [390](evidencia/b390.jpg) |
| C · Luz | [1360](evidencia/c1360.jpg) | [390](evidencia/c390.jpg) |

## Qué se comprobó

Se abrió la URL pública en Chromium y se comparó con builds aislados del PR. La referencia de main fue dff4571. La primera versión inspeccionada, 126af59, quitaba los controles de portada. En 99003e4 volvió la pausa fuera de la imagen. El último commit comprobado, 527c677, solo cambia scripts/visual_snapshots.mjs. La comparación conserva la misma primera foto y el tema claro. El cierre del candidato cambia la pregunta por una invitación, equilibra el título y anima su entrada. El resto conserva la misma secuencia de secciones.

En ambas versiones el oscurecimiento azul permite superponer el título pero oculta el tendido sobre la estructura. Los cuatro servicios tienen el mismo espacio y las mismas dos acciones. Seis fotos aparecen en cajas similares y vuelven a utilizar algunas imágenes de portada. Las tres señales de confianza comparten otra caja. La cobertura es una línea de enlaces pequeños. En móvil la primera pantalla acumula navegación, contacto, confianza y el inicio de servicios antes de que se pueda examinar una foto sin texto superpuesto.

## Por qué puede parecer una plantilla

Es una hipótesis de diseño. El aspecto visual por sí solo no permite atribuir autoría a una IA.

- **Todo tiene la misma jerarquía.** El mismo radio, borde, sombra y fondo se repiten en credenciales, servicios, fotos y cierre. Al entrecerrar los ojos se reconoce la cuadrícula antes que el oficio. Reservar el mayor peso para un trabajo concreto y convertir servicios en un índice hace más fácil distinguirlos.
- **La evidencia llega tarde.** La perspectiva de la obra, el orden del tablero y la luz terminada son las tres señales más particulares de JM. Una rotación cada seis segundos impone el tiempo de lectura y la máscara iguala colores muy distintos. Se comparan imágenes fijas y recorrido manual.
- **La marca depende demasiado de controles.** El verde de WhatsApp tiene más protagonismo que las iniciales JM. «Pedir presupuesto» inicia la guía y «Consultar por WhatsApp» permite escribir directamente. Esa distinción es valiosa. Se separan en cabecera y cuerpo, y se reserva el contacto contextual para el servicio abierto.
- **El texto enumera categorías sin mostrar una decisión de trabajo.** «Si tenés planos o fotos» o «si salta una térmica» ayudan más que repetir «trabajos reales». Conviene conservar el voseo, los límites de cobertura y las condiciones de presupuesto. La nueva frase de cierre del PR encaja en obras pero puede dejar fuera a quien solo quiere resolver una falla.

## Qué aportaron las referencias

| Referencia | Observación y aplicación |
| --- | --- |
| [Bonjoch](https://www.bonjoch.com/) | El estudio presenta una idea sobre el detalle antes de explicar su actividad. En A el título expresa el alcance del oficio, acompañado inmediatamente por el tipo de instalación y la zona. |
| [Andisa](https://andisa.com.ar/trayectoria.html) | Describe trabajos eléctricos por alcance de ejecución. En JM el pie identifica la tarea visible. Para pasar a casos completos falta verificar alcance, zona y permiso de publicación por obra. |
| [Pimlico](https://www.pimlicoplumbers.com/) | Separa reparación, instalación y detección de fallas. B empieza por el problema del cliente. Se descartan promesas de guardia o tiempos de llegada ajenas a JM. |
| [Studio MK27](https://mk27.com/) y [Bael](https://www.bael.com.ar/proyectos/) | El estudio organiza su archivo por tipologías y la empresa de iluminación identifica obras realizadas. C usa la luz como entrada al archivo y mantiene acceso directo al resto del trabajo. |

## Decisiones y costos de cada alternativa

**A · Oficio.** Un titular en Newsreader se enfrenta a una foto cálida de iluminación y una segunda toma del instalador. Son registros distintos, sin relación de antes y después comprobada. El cobre de la última palabra recoge el color de las luminarias. El fondo marfil y el grafito verdoso mantienen contraste sin teñir las fotos. Dos tamaños de imagen alternan detalle y contexto. La lectura se detiene donde el visitante elige. La portada conserva acceso a servicios, pero una falla exige buscar más abajo si se ignora el menú.

**B · Taller.** El amarillo de señalización y Barlow Condensed funcionan a distancia. Las iniciales en Archivo Black inclinado y el retrato de trabajo dominan la apertura. El índice empieza por una falla y deja las fotos para después. Los detalles se abren en el lugar y la consulta recuerda la elección. Es la vía más directa para reparaciones. El amarillo intenso puede restar delicadeza a terminaciones de interiorismo. Antes de publicar, verificar autorización para destacar a la persona retratada.

**C · Luz.** La diagonal de la línea LED conduce la vista hacia la instalación. DM Sans, carbón y texto claro dejan que el color cambie con la foto. Flechas, pie y posición sustituyen la rotación automática. La galería alterna una vista frontal y una lateral para examinar la terminación. Es la versión más próxima a la estructura publicada. Su riesgo es parecer un especialista exclusivo en iluminación.

**Decisión recomendada.** A permite reconocer la mano de obra y el resultado sin encasillar la actividad. Mantendría su composición y evaluaría el vocabulario de B en el índice de servicios. Evitaría sumar también el carrusel de C. Ninguna de las tres firmas tipográficas queda aprobada como logotipo.

## Pruebas y límites

- HTML independiente generado con los 4 servicios, 6 zonas, 5 categorías y 24 fotos de landing.ts. Los títulos exploratorios, la tipografía y la disposición pertenecen a la maqueta. Cada detalle se abre en la misma página. Hay un formulario común abreviado para comparar los recorridos. Las fichas SEO, la guía adaptativa completo y el selector de tema permanecen en el producto.
- Chromium a 320, 390, 768, 1024 y 1360 px, sin desborde horizontal. A 390 y 1360 se probaron cambio de propuesta, galería, filtro de exteriores, decodificación de las 24 fotos, teclado, visor, criterios, selección de servicios y zonas, y enlaces con origen hero, servicios, zona y final. Se verificó la URL sin enviar mensajes. Para repetir con la maqueta abierta, ejecutar `playwright-cli run-code "$(cat docs/ui-ux/identidad/prueba.js)"`.
- El control del sitio se ejecutó en el árbol aislado de main con make check, integridad, galería y smoke HTTP de staging en 4891. Pasaron 45 pruebas y Astro informó cero errores, advertencias y sugerencias. Estas comprobaciones cubren el sitio base. Las maquetas tienen su propia prueba y el archivo autocontenido de comparación no se propone como formato de entrega web.
- Revisión visual de las capturas en escritorio y móvil. Se trasladó la barra de comparación a la parte superior para evitar tapar la imagen y se ajustaron recortes y contraste. Quedan pendientes pruebas con usuarios, teléfonos físicos y lectores de pantalla. No hay datos para afirmar una mejora de conversión.

## Cómo elegir sin depender del gusto

Mostrar una sola portada durante cinco segundos, alternando el orden entre participantes. Preguntar qué hace la empresa, dónde trabaja y qué recuerdan. Después pedir que encuentren un ejemplo de una obra en seco, que consulten por un tablero en Godoy Cruz y que ubiquen el contacto directo sin enviar nada. Registrar primer clic, dudas y abandono. Si A es recordada pero las fallas cuestan localizar, probar su portada con el índice de B antes de decidir. Si C se asocia solo a luminarias, reservarla para un futuro recorrido comercial. La evidencia útil será el recuerdo espontáneo de JM y el éxito por tarea.
