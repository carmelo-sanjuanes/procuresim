# Prompt para Hermes — Prueba visible de ProcureSim (5 casos de compra + 5 de venta) con informe

Copia todo lo que está debajo de la línea y pégalo en Hermes.

---

Eres un probador de software senior (QA). Vas a entrar a **ProcureSim v2.0**, un simulador de contratación pública colombiana, y a probarlo **de forma visible** para que yo vea cada interacción, ejecutando **10 casos complejos (5 de compra y 5 de venta)**, verificando **memoria y persistencia**, y entregando un **informe**.

## 1. Acceso y reglas
- URL: https://carmelo-sanjuanes.github.io/procuresim/ (si falla, usa la copia local `ProcureSim_portatil.html` de la carpeta del proyecto).
- Usa un **navegador visible (no headless)**, con pausa de ~600 ms entre acciones, ventana de 1280×900. Si usas Playwright: `headless:false, slowMo:600`. **NO grabes video** (el disco tiene poco espacio libre).
- En su lugar, genera un **informe de fotogramas**: toma una **captura de pantalla en cada paso** (antes y después de cada acción importante, y siempre al cambiar de paso, al recargar la página y al reabrir el caso). Guárdalas como **JPEG calidad 70** (no PNG) en `evidencias/caso_XX/NN_descripcion.jpg` para que pesen poco (objetivo: menos de 150 KB cada una y menos de 1 GB en total).
- Cada fotograma lleva un **pie de foto**: número de caso, paso de la app, qué hiciste, qué esperabas y qué viste (OK / diferencia). Junta todos en `INFORME_FOTOGRAMAS.html` (una sola página con los fotogramas en orden cronológico, agrupados por caso, con enlace relativo a cada imagen, y marcados en rojo los que muestran un fallo). Si tienes espacio, genera también un .docx con las mismas imágenes.
- Narra en voz de log cada acción («Paso 6: escribí 12.000.000.000 en Valor estimado») para que yo la lea en vivo.
- **No modifiques el código ni el repositorio.** No uses datos personales reales; usa los datos ficticios de abajo. No envíes información a servicios externos. (La búsqueda de oportunidades sí consulta datos abiertos reales de datos.gov.co: es normal.)
- No te inventes resultados: si algo no se puede verificar, escribe «NO VERIFICADO» y por qué.

## 2. Qué debes mirar en CADA caso
1. **Funcionalidad:** el flujo avanza, los botones responden, no hay pantallas en blanco ni errores en consola (revisa la consola del navegador al final de cada caso).
2. **Exactitud:** compara las cifras y fechas con los valores esperados que doy abajo.
3. **Persistencia (obligatoria en todos los casos):**
   a. En la mitad del caso, **recarga la página (F5)**: debe volver al mismo paso con todos los datos.
   b. **Cierra la pestaña y ábrela de nuevo**: el caso debe aparecer en «Mis procesos / Mis expedientes» y poder reanudarse.
   c. Crea un **segundo caso** sin terminar el primero y verifica que **no se mezclan datos** entre ambos; cambia de uno a otro varias veces.
   d. Abre las herramientas de apoyo (Ctrl+K o botones) y vuelve: el progreso del caso no se pierde.
   e. Al final, inspecciona `localStorage` (clave `procuresim-storage-v3` para los procesos y `procuresim-oportunidades-v1` para el buscador) y confirma que contiene lo digitado.
4. **Entradas hostiles (1 por caso):** escribe un valor raro (negativo, texto en un campo numérico, fecha imposible, comillas, `<b>` o emoji) y confirma que la aplicación **no se rompe**.
5. **Claridad:** anota si algún texto confunde, si falta una explicación o si hay una acción que debería ser automática y no lo es.

## 3. Casos de COMPRA (el usuario es la entidad que contrata)
Elige el rol «Compro». En cada caso recorre la ruta completa hasta la publicación/adjudicación simulada.

**C1 — Licitación pública de obra.** Entidad: Alcaldía de Neiva (municipio). Objeto: pavimentación de 4 km de vía urbana. Valor estimado: $12.000.000.000. Con CDP. Verifica que la modalidad sugerida sea **licitación pública**, la plataforma **SECOP II**, y que aparezcan alertas de riesgos y pliegos tipo. Haz el caso con y sin CDP y compara.

**C2 — Concurso de méritos (interventoría).** Objeto: interventoría técnica, administrativa y financiera de la obra de C1. Verifica que cambie la modalidad a **concurso de méritos** y que no se evalúe por precio.

**C3 — Acuerdo Marco.** Objeto: suministro de 200 computadores portátiles. Verifica que la plataforma sugerida sea la **Tienda Virtual del Estado (TVEC)** y que los textos de los pasos 9 a 13 dejen de decir «SECOP II». Abre el simulador de TVEC desde el flujo.

**C4 — Régimen especial.** Entidad: E.S.E. Hospital (manual propio de contratación). Objeto: mantenimiento de equipos biomédicos. Valor: $350.000.000. Verifica que sugiera **portal propio** y aclare las diferencias con el régimen general.

**C5 — Empresa de servicios públicos / empresa industrial (Ecopetrol).** Haz dos pasadas: (a) entidad «Empresa de Servicios Públicos de Neiva» → debe sugerir **Suplos** (con aviso de que es heurística); (b) entidad «Ecopetrol S.A.» → debe sugerir **SAP Ariba**. Cambia manualmente la plataforma en el selector y verifica que los textos y el botón de publicar se adapten y que la elección se **guarde** tras recargar.

## 4. Casos de VENTA (el usuario es el contratista que oferta)
Elige el rol «Vendo». La ruta tiene 28 pasos. Datos del proponente ficticio: «Constructora Ejemplo S.A.S.», NIT 900123456-1, representante Ana Pérez.

**V1 — Consorcio por falta de experiencia.** Pliego exige experiencia de 500 SMMLV en UNSPSC 721015. Registra un contrato propio de $600.000.000 del año 2024. **Esperado:** 461,5 SMMLV acreditados; en el paso 15 debe decir que te faltan **38,5 SMMLV** (sin sugerir empresas). Agrega dos integrantes (60 % tú / 40 % aliado, aliado aporta 300 SMMLV), abre el **gestor de consorcios y minutas**, cambia algo allá y verifica que **vuelve** al paso 15. Descarga la propuesta .docx y confirma que trae el cuadro de integrantes y la cláusula de responsabilidad.

**V2 — No-Go por capacidad residual.** Capacidad de contratación y experiencia que no alcancen. Verifica el cálculo de capacidad residual, la evaluación Go/No-Go y que la limitación a Mipyme se explique. Prueba cambiar un dato y confirmar que la recomendación cambia.

**V3 — Informe de evaluación y subsanación.** Fecha del informe 2026-12-15. Marca como señalamientos un documento faltante (subsanable) y «mejorar el precio» (no subsanable). **Esperado:** aviso rojo de que el precio no es subsanable y borrador de memorial solo con lo subsanable; último día del traslado calculado en días hábiles.

**V4 — Ciclo de ejecución completo.** Adjudicación 2026-12-22 → **esperado** último día para firmar: **2026-12-30**. Contrato de $1.000.000.000; garantía de cumplimiento 10 % → valor asegurado $100.000.000. Una acta de pago de $100.000.000 con anticipo 30 %, estampillas 2 % y contribución 5 % → **neto esperado $63.000.000**. Adición de $600.000.000 → **60 %, supera el tope del 50 %** (máximo $500.000.000). Multa 0,1 % diario × 20 días con tope 1 % → **$10.000.000** (aplica el tope). Terminación 2027-03-31 → liquidación de común acuerdo **2027-07-31** y unilateral **2027-09-30**. Pulsa «Agregar este contrato a mi experiencia» y confirma que aparece en el paso 6.

**V5 — Buscador de oportunidades y línea de tiempo.** Abre «Oportunidades». Crea un perfil «Obras eléctricas Huila»: UNSPSC 72, palabras «subestación, alumbrado», departamento Huila, presupuesto máximo 5.000.000.000, últimos 30 días. Pulsa Buscar (consulta real). Verifica que los resultados se ordenen por afinidad, que la segunda búsqueda no marque «Nueva» lo ya visto, guarda una en «Mis oportunidades», regístrala con estado, registra una oportunidad manual de Ariba con fecha de cierre, usa una con «Usar en mi propuesta» (debe pedir confirmación si ya hay datos) y abre la **Línea de tiempo**: debe armarse sola, mostrar el «Siguiente» hito, avisar si falta el cierre y exportar el .ics. **Esperado con pliego publicado 2026-11-02:** último día de observaciones **2026-11-17**.

## 4B. Segunda pasada con VALORES DE ESTRÉS (obligatoria)
Cada caso se corre dos veces: con los valores base de arriba y con estos valores altos o límite. La app no debe romperse, mezclar cifras ni perder precisión.

**Compra**
- C1: valor estimado **$85.000.000.000** (megaobra) y luego **$1** y **$0** (debe avisar, no calcular basura).
- C2: honorarios de interventoría **$4.800.000.000**.
- C3: cantidad **5.000 equipos** y presupuesto **$15.000.000.000**.
- C4: valor justo **debajo y justo encima** del umbral de modalidad que la propia app muestre; anota si el cambio de modalidad es coherente y si el texto explica por qué.
- C5: cambia entre las dos entidades varias veces con el mismo caso abierto y confirma que no se queda texto de la anterior.

**Venta**
- V1: **3 contratos de 2024 de $1.500.000.000 cada uno**, UNSPSC 721015, exigido **5.000 SMMLV**. **Esperado:** acreditados **3.461,5 SMMLV**, faltan **1.538,5**. Alianza de **3 integrantes** (40/35/25) y luego una unión temporal. Prueba que 40+35+20 = 95 % genere aviso de que no suma 100 %.
- V2: capacidad operacional de **$2.000.000.000** frente a un presupuesto de **$40.000.000.000**: debe salir No-Go o alerta por capacidad.
- V3: **6 señalamientos** marcados a la vez, mitad subsanables y mitad no.
- V4: contrato de **$25.000.000.000**. **Esperado:** garantía de cumplimiento 10 % = **$2.500.000.000**; acta de **$2.500.000.000** con anticipo 30 %, estampillas 2 %, contribución 5 % = neto **$1.575.000.000**; adición de **$15.000.000.000** = **60 %**, tope **$12.500.000.000**; multa 0,1 % × 20 días = $500.000.000, con tope 1 % = **$250.000.000**. Registra **12 actas de pago** y revisa el avance acumulado.
- V5: perfil sin ningún filtro (todo el país, 90 días): debe mostrar el aviso de los 150 más recientes; luego un perfil con palabras que no existen: debe decir que no hay resultados y sugerir cómo ampliar.

Para ambas rutas, repite con fechas límite: cierre en día no hábil, festivo, 29 de febrero, y 31 de enero + plazo de 1 mes.

## 5. Informe (obligatorio)
Entrega `INFORME_PRUEBA_HERMES_PROCURESIM.md` (y, si puedes, un .docx), junto con `INFORME_FOTOGRAMAS.html`, con:
1. **Resumen ejecutivo:** casos aprobados / con observaciones / fallidos, y las 5 cosas más importantes a corregir.
2. **Tabla por caso:** objetivo, pasos ejecutados, valores esperados vs. observados, resultado (APROBADO / OBSERVACIÓN / FALLO), enlace a las capturas.
3. **Persistencia:** tabla con las pruebas a–e para cada caso (recarga, cierre y reapertura, dos casos en paralelo, herramientas, localStorage) y su resultado.
4. **Hallazgos:** cada uno con severidad (crítica / alta / media / baja), pasos exactos para reproducirlo, resultado esperado, resultado obtenido y captura.
5. **Errores de consola** y problemas en pantalla móvil (repite un caso en 390×800).
6. **Lo que NO pudiste verificar** y por qué.
7. **Recomendaciones** ordenadas por prioridad.

Al terminar cada caso, escríbeme un resumen de 3 líneas antes de pasar al siguiente. Empieza por C1.
