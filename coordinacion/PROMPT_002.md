# PROMPT_002 — Corrección de superposición en `ContractFlowchartView.tsx` y SMMLV 2026 en vista previa HTML

- **Fecha / hora (Bogotá):** 2026-12-06 00:52
- **Origen:** Diagnóstico UI/datos ronda 002 · `INFORME_001.md` (riesgo residual en `vista_previa_procuresim_vanilla.html`)
- **Tipo:** bug menor / UI

---

## Objetivo
Evitar que el recordatorio flotante «Pendiente en Expediente / Anexar CDP antes de radicar» tape los botones inferiores de acción en `ContractFlowchartView.tsx`, y actualizar el SMMLV 2026 desactualizado en `vista_previa_procuresim_vanilla.html`.

---

## Contexto
1. En `src/modules/flowchart/ContractFlowchartView.tsx`:
   - El recordatorio flotante (`fixed bottom-6 right-6 z-40 ... max-w-xs`, líneas 1145–1171) se muestra cuando `cdpPendiente && !numeroCdp && paso > 1`.
   - El contenedor principal (`p-4 sm:p-8`, línea 1000) no reservaba margen inferior suficiente, por lo que en `modoChecklist` el botón inferior derecho `Ver Mirada Preventiva y Blindaje` (líneas 1365–1375) y otros botones inferiores quedaban cubiertos por la tarjeta flotante.
2. En `vista_previa_procuresim_vanilla.html`:
   - La línea 337 mostraba `SMMLV 2026: $1.423.500` y la línea 1951 fijaba `const smmlv2026 = 1423500;`, valores correspondientes a 2025.

---

## Qué hacer
1. En `src/modules/flowchart/ContractFlowchartView.tsx`, agregar margen inferior (`pb-44 sm:pb-44`) al contenedor cuando el recordatorio flotante esté activo (`cdpPendiente && !numeroCdp && paso > 1`) para que nunca tape los botones inferiores de acción.
2. En `vista_previa_procuresim_vanilla.html`, reemplazar `1423500` / `1.423.500` por `1750905` / `1.750.905`.
3. Documentar la ronda en `coordinacion/PROMPT_002.md`, `coordinacion/INFORME_002.md` y actualizar `coordinacion/README.md`.

---

## Archivos que se pueden tocar
- `src/modules/flowchart/ContractFlowchartView.tsx`
- `vista_previa_procuresim_vanilla.html`
- `coordinacion/PROMPT_002.md`
- `coordinacion/INFORME_002.md`
- `coordinacion/README.md`

---

## Qué NO tocar
- `src/core/engines/` y `src/core/engines/__tests__/`.
- `.env*`, `.git`, `_documentos_privados`.

---

## Criterios de aceptación (verificables)
- [ ] `npm test` pasa sin errores.
- [ ] `npm run build` pasa sin errores.
- [ ] `npm run lint` pasa con 0 errores.
- [ ] `vista_previa_procuresim_vanilla.html` tiene 0 ocurrencias de `1423500` y `1.423.500`.
- [ ] Datos legales afectados y a verificar por Carmelo: ninguno nuevo (se alinea la vista previa HTML al `SMMLV_2026 = 1750905` ya vigente en `src/core/domain/constants.ts`).
