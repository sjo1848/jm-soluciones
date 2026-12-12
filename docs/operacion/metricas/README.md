# Medición comercial de JM Soluciones

Usá copias fuera del repositorio y con acceso restringido. Cada consulta ocupa una fila. Las plantillas versionadas están vacías y los ejemplos sintéticos se guardan por separado. El generador rechaza archivos marcados como ejemplo.

- [Plantilla de consultas](plantilla_consultas_jm.csv)
- [Plantilla de cobros](plantilla_cobros_jm.csv)
- [Ejemplo sintético de consultas](ejemplo_consultas_sinteticas.csv)
- [Ejemplo sintético de cobros](ejemplo_cobros_sinteticos.csv)
- [Guía de revisión semanal](resumen_semanal_template.md)

## Registro

| Campo | Cómo completarlo |
| --- | --- |
| `id` | UUID v4 aleatorio generado localmente. Ejemplo `python3 -c 'from uuid import uuid4; print(uuid4())'`. Conservá el mismo ID al registrar un cobro. |
| `fecha_consulta` | Fecha local de Argentina, en formato `YYYY-MM-DD`. |
| `canal` | `google-organico`, `google-perfil`, `referido`, `contacto-directo`, `red-social`, `otro` o `desconocido`. WhatsApp es el medio de conversación. Registrá cómo llegó la persona si hay evidencia. |
| `origen_cta` | Copiá «Origen web» cuando exista. Valores `hero`, `encabezado`, `servicios`, `servicio-detalle`, `orientador`, `final`, `flotante`, `404`, `zona` o `desconocido`. |
| `recorrido` | `orientador` cuando el mensaje contiene «Recorrido: orientador», `directo` si se conoce ese acceso, o `desconocido`. |
| `zona`, `servicio`, `tipo_cliente` | Categorías breves y consistentes, como Luján de Cuyo, Tableros eléctricos y residencial. Usá `desconocido` si falta evidencia. |
| `calificada` | `si` cuando hay una necesidad concreta en una zona atendible, `no` si no reúne esos criterios o `desconocido` si falta información. |
| `fecha_presupuesto`, `fecha_aceptacion` | Día real en que se envió el presupuesto o el cliente aceptó. Dejá vacío si el hito todavía no se conoce. Una aceptación requiere un presupuesto registrado. |
| `importe_acordado_ars` | Importe efectivamente acordado. Requiere aceptación. Dejá vacío cuando se desconoce y usá cero solo si el valor confirmado es cero. |
| `fecha_cobro`, `importe_cobrado_ars` | Para un único cobro. Si hay cuotas o pagos parciales, dejá vacías ambas columnas en consultas y registrá cada transacción en el segundo CSV. |

Cada transacción en el segundo CSV lleva su `id_cobro` aleatorio único, `id_consulta` existente, fecha efectiva e importe. Si un cobro único pasa a ser parcial, mové la primera transacción a ese CSV y vaciá las columnas de cobro en la consulta. El generador rechaza la duplicación entre formatos. Los importes usan punto decimal, hasta dos decimales y ningún separador de miles, como `12345.60`. Las comas internas se conservan al exportar como CSV UTF-8 con campos entrecomillados.

Excluí nombres, teléfonos, domicilios, mensajes libres y respuestas del asistente. Las categorías vacías cuentan como `desconocido`. Los registros y los informes agregados reales quedan fuera de GitHub.

## Generar el resumen semanal

    ./scripts/generate_weekly_metrics.sh /ruta/privada/consultas.csv 2026-12-01 2026-12-07 /ruta/privada/resumen.md --cobros /ruta/privada/cobros.csv

Se puede omitir la salida para imprimir el informe y `--cobros` cuando no se usan pagos parciales. El período incluye ambas fechas. La cohorte se selecciona por fecha de consulta y sus hitos se computan hasta la fecha final. Los cobros se suman por fecha efectiva, incluso si la consulta se inició antes. Los ratios muestran numerador, denominador y N/D cuando el denominador es cero.

## Migración de registros anteriores

Conservá el original en una ubicación privada y trasladá solo consultas reales. Las dos filas de la antigua plantilla pública eran ejemplos. Generá un UUID nuevo por consulta y trasladá la fecha argentina de `fecha_hora`. `sin_dato` pasa a `desconocido`. `whatsapp` por sí solo no permite conocer el canal de adquisición. Convertí `calidad_consulta` únicamente si hay evidencia de la necesidad concreta y de la zona atendible.

Usá `presupuesto_enviado_fecha` si consta un envío efectivo. `cerrada=si`, `ticket_promedio_ars` o `facturado_ars` por sí solos no acreditan fecha de aceptación, importe acordado ni cobro. Incorporá esos hitos cuando puedas verificarlos. Omití `observaciones` y `proximo_seguimiento`. Algunas consultas históricas pueden conservarse únicamente en el registro privado anterior si los hitos requeridos para importarlas no se pueden verificar.
