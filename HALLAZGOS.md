# HALLAZGOS — ProcureSim

Estados: `ABIERTO` → `CORREGIDO` (Claude) → `VERIFICADO` (Hermes en la siguiente auditoría).
Clasificación: *menor* (lo corrige Claude directo) o *funcional* (pasa a Antigravity vía PROMPT).

| ID | Sev. | Clase | Área | Hallazgo | Estado |
|---|---|---|---|---|---|
| H-001 | Media | menor | Compro · Evaluación | Oferta del Consorcio Andino fija en $405.000.000 sin relación con el presupuesto | VERIFICADO (navegador 2026-12-05: $12.150M sobre $12.000M) |
| H-002 | Baja | menor | Compro · Cuantía | $1 se mostraba como «0 SMMLV» | VERIFICADO (navegador 2026-12-05: `< 0,1 SMMLV`) |
| H-003 | Media | menor | Compro · Cuantía | Valor vacío o $0 se clasificaba como Mínima Cuantía y la «Ruta adoptada» aparecía completa | VERIFICADO (navegador 2026-12-05: pide valor, no asume modalidad) |
| H-004 | Media | menor | Legal | Guía Cowork usa SMMLV 2026 desactualizado ($1.423.500; vigente $1.750.905) y «Opción A: La Trampa» | VERIFICADO (ronda 001 + Paso 10 neutro en navegador) |
| H-005 | Media | menor | Legal | Verificar con fuente: UVT, Art. 4 Ley 1882, 50 % Art. 40 Ley 80 en pesos, plazos «verifícalo» | ABIERTO (requiere revisión humana) |
| H-006 | — | — | QA | Verificados en navegador (2026-12-05): consola limpia (0 errores), móvil 390×800 (encabezado corregido), F5 y ruta Vendo 1–28. Pendiente en navegador: cerrar/reabrir pestaña, segundo expediente, entrada hostil y casos C2+ | EN PROGRESO (parcialmente verificado) |
