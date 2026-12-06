# coordinacion/

Intercambio entre Antigravity y Claude. Un par de archivos por ronda, numerados con tres dígitos:

- `PROMPT_001.md` — lo escribe Antigravity (plantilla: `PLANTILLA_PROMPT.md`)
- `INFORME_001.md` — lo escribe Claude (plantilla: `PLANTILLA_INFORME.md`)
- Si Antigravity no acepta el informe: `PROMPT_002.md` con las correcciones.

No se borran: son el historial. Estado de cada ronda en la tabla de abajo.

| N.º | Origen (hallazgo/objetivo) | Estado |
|---|---|---|
| 000 | Ronda 6 (H-001 a H-003): corregida sin prompt previo | Aceptado por Antigravity (12/12 tests Vitest, diff verificado) |
| 001 | H-004 y H-006: Guía Cowork, SMMLV $1.750.905 y pruebas SecopIncidents | `INFORME_001.md` entregado (16/16 tests Vitest, build y lint 0 errores) |
| 002 | Superposición recordatorio CDP en `ContractFlowchartView.tsx` y SMMLV 2026 en `vista_previa_procuresim_vanilla.html` | `INFORME_002.md` entregado (84/84 tests Vitest, build y lint 0 errores) |
| 003 | Typos normativos e inconsistencias numéricas/coherencia en `casosSimuladosMaestros.ts` | `INFORME_003.md` entregado (112/112 tests Vitest, build y lint 0 errores) |
