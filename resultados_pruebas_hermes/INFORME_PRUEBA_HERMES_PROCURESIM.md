# Informe QA ProcureSim v2.0 — C1

## Alcance y resultado

Fecha de ejecución: 6 de noviembre de 2026 (zona horaria America/Bogota).
Copia probada: `ProcureSim_portatil.html` local. Viewport verificado: 1366×768. Datos ingresados ficticios.

Resultado C1: OBSERVACIÓN (flujo base completado hasta adjudicación simulada; estrés y pasada sin CDP pendientes).

## C1 — Licitación pública de obra

| Elemento | Esperado | Observado | Estado |
|---|---|---|---|
| Entidad/objeto | Alcaldía de Neiva; pavimentación 4 km | Alcaldía de Neiva identificada; objeto ingresado | OK |
| Valor/CDP | $12.000.000.000 con CDP | CDP-QA-C1-2026; $12.000.000.000 COP | OK |
| Modalidad | Licitación pública | Licitación Pública; cálculo mostrado: 6.853,6 SMMLV | OK |
| Plataforma | SECOP II | SECOP II; botón de simulación SECOP II | OK |
| Riesgos/pliegos tipo | Alertas y pliegos tipo | Aparecen tres cuidados preventivos, riesgos territoriales y cláusula de pliegos tipo | OK |
| Publicación/adjudicación | Ruta completa simulada | Simulación avanzó por publicación, respuestas/adenda, apertura y adjudicación; Resolución 048-2026 | OK |
| Ganador | NO especificado por el caso | SOLUCIONES TERRITORIALES S.A.S. (BIC), $11.850.000.000, 98,50 puntos | Informativo |
| Persistencia F5 | Mantener paso y datos | Antes y después: vista de adjudicación, objeto y CDP visibles; almacenamiento JSON contiene el objeto. Conteo de procesos: 5 antes/después | OK |
| Pasada sin CDP | Comparar con y sin CDP | Ruta sin CDP abierta; aviso “Anexar CDP antes de radicar” y expediente indica “Estructurando sin CDP” | OBSERVACIÓN |
| Estrés $85.000.000.000 | Debe conservar exactitud y licitación | 48.546,3 SMMLV; sugiere Licitación Pública | OK |
| Estrés $1 | Evitar cálculo basura | Muestra 0 SMMLV y Mínima Cuantía por debajo de 65 SMMLV | OBSERVACIÓN: redondea a 0, lo que puede confundir |
| Estrés $0 | Aviso, no basura | Al limpiar a 0, se oculta el análisis matemático; no vi alerta explícita de valor inválido | OBSERVACIÓN |
| Comparación sin CDP | La modalidad debe seguir el valor/ser explicada | Sin CDP y sin valor ingresado, la lista mostró “Ruta adoptada: Mínima Cuantía”; no queda claro que falte cuantía y se arrastra el valor límite previo | OBSERVACIÓN: posible estado obsoleto |
| Entrada hostil | Rechazo seguro/continuidad | NO VERIFICADO: no se introdujo en este recorrido | Pendiente |

## Hallazgo observado

- Severidad: media — inconsistencia en datos de la simulación.
- Reproducción: completar el caso base, pulsar “Publicar Proceso en SECOP II”, pasar a apertura y ver el informe de evaluación.
- Esperado: valores de ofertas coherentes con el presupuesto de $12.000.000.000 y orden económico verosímil.
- Obtenido: el CONSORCIO ANDINO 2026 aparece con oferta de $405.000.000, muy inferior al presupuesto y a las otras dos ofertas; no se muestra una alerta visible que explique esa diferencia. El ganador reportado es SOLUCIONES TERRITORIALES S.A.S. por $11.850.000.000.
- Captura relacionada: `evidencias/C1_paso_05.jpg` (pantalla posterior a adjudicación y recarga).

## Persistencia

| Prueba | Resultado |
|---|---|
| F5 en estado final | OK: misma URL local, vista de adjudicación y datos de proceso presentes antes/después |
| Cerrar/reabrir pestaña | NO VERIFICADO |
| Segundo proceso paralelo / alternar | NO VERIFICADO |
| Herramientas de apoyo y retorno | NO VERIFICADO |
| localStorage `procuresim-storage-v3` | Objeto y CDP de C1 detectados en JSON; la vista rehidrató tras F5. Clave contiene además procesos de datos de demostración previos (conteo total 5) |
| localStorage `procuresim-oportunidades-v1` | NO VERIFICADO; no aplica a este caso y no se inspeccionó |

## Consola y pantalla móvil

Consola del navegador: NO VERIFICADO (no se obtuvo lectura fiable del registro de consola).
Vista móvil 390×800: NO VERIFICADO.

## Evidencias

- `evidencias/C1_paso_01.jpg`: búsqueda de entidad Alcaldía de Neiva.
- `evidencias/C1_paso_02.jpg`: selección/confirmación de entidad y área.
- `evidencias/C1_paso_05.jpg`: estado final tras recarga, adjudicación y datos visibles.

Nota de evidencia: las capturas intermedias de todos los pasos no pudieron recuperarse porque el navegador devolvía una captura temporal compartida y una llamada CDP de captura JPEG agotó tiempo. No se presentan como existentes.

## Pendientes antes de marcar C1 como aprobado

1. Repetir con $85.000.000.000, $1 y $0.
2. Ejecutar segunda pasada sin CDP y comparar.
3. Probar una entrada hostil y cierre/reapertura, segundo expediente y herramientas.
4. Verificar consola y capturas para cada transición.
