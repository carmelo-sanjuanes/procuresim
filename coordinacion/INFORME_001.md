# INFORME_001 — responde a PROMPT_001

- **Fecha / hora (Bogotá):** 2026-12-05 23:27
- **Resultado:** cumplido

## Qué se hizo
1. **Guía Cowork (`resultados_pruebas_cowork/GUIA_Y_PROTOCOLO_PRUEBA_COWORK.md`):**
   - Se reemplazó el valor desactualizado `$1.423.500` por `$1.750.905` (SMMLV 2026, Decreto 1469 de 2025).
   - Se actualizó la instrucción de la Misión 3 / Paso 10 para reflejar la interfaz neutra actual (`Postura A` y `Postura B` con orden alternado) sin delatar la respuesta correcta, indicando al evaluador elegir a propósito la postura que acepta la póliza extemporánea y verificar la advertencia del Art. 5 de la Ley 1882.
2. **Corrección de referencias rotas a imágenes `.png` de Sanjuanés (`index.html`, `src/`):**
   - Se migraron las 9 referencias activas a `.png` eliminados hacia los `.svg` vigentes en `public/sanjuanes/` (`sanjuanes-icon-tile.svg`, `sanjuanes-symbol-lime.svg`, `sanjuanes-logo-horizontal-light.svg` y `sanjuanes-logo-horizontal-dark.svg`).
3. **Alineación de `sinValorCuantia` en `src/modules/flowchart/ContractFlowchartView.tsx`:**
   - En el checklist (`mirada-preventiva`) y en la tarjeta de ruta del Paso 7, cuando `regimenSeleccionado === 'LEY_80' && sinValorCuantia`, la interfaz ya no da por completada la ruta ni muestra `0 SMMLV / Mínima Cuantía`, sino que solicita ingresar el presupuesto estimado en el Paso 6.
4. **Trazabilidad y estado (`HALLAZGOS.md`, `coordinacion/README.md`):**
   - Se actualizó `H-004` a `CORREGIDO (ronda 001)` en `HALLAZGOS.md`.
   - Se actualizó el estado de la ronda `001` en `coordinacion/README.md`.

## Archivos modificados / creados
| Archivo | Cambio |
|---|---|
| `resultados_pruebas_cowork/GUIA_Y_PROTOCOLO_PRUEBA_COWORK.md` | SMMLV 2026 actualizado a `$1.750.905` e instrucción del Paso 10 alineada a Postura A / Postura B |
| `HALLAZGOS.md` | `H-004` cambiado a `CORREGIDO (ronda 001)` |
| `coordinacion/README.md` | Estado de ronda `001` actualizado |
| `coordinacion/INFORME_001.md` | Informe de ronda 001 creado |
| `index.html` | Favicon migrado a `/sanjuanes/sanjuanes-icon-tile.svg` (`image/svg+xml`) |
| `src/components/Sidebar.tsx` | Referencias `.png` migradas a `sanjuanes-icon-tile.svg`, `sanjuanes-logo-horizontal-light.svg` y `sanjuanes-symbol-lime.svg` |
| `src/components/TopHeader.tsx` | Referencia `.png` migrada a `sanjuanes-icon-tile.svg` |
| `src/components/WelcomeBriefingModal.tsx` | Referencia `.png` migrada a `sanjuanes-logo-horizontal-dark.svg` |
| `src/modules/scoring/ScoringSimulatorView.tsx` | Referencia `.png` migrada a `sanjuanes-icon-tile.svg` |
| `src/modules/progressive/ProgressiveFlowView.tsx` | Referencia `.png` migrada a `sanjuanes-logo-horizontal-light.svg` |
| `src/mock-data/proveedoresDemo.ts` | `logoUrl` migrado a `sanjuanes-logo-horizontal-dark.svg` |
| `src/modules/flowchart/ContractFlowchartView.tsx` | Resguardo de `sinValorCuantia` en `mirada-preventiva` y Paso 7 |

## Verificación
| Criterio del prompt | Estado | Evidencia |
|---|---|---|
| `npm test` | EJECUTADO-OK | `Test Files 2 passed (2)`, `Tests 16 passed (16)` (`SecopIncidentsSimulatorEngine.test.ts` 4 tests + `DynamicRiskAndThresholdsEngine.test.ts` 12 tests) |
| `npm run build` | EJECUTADO-OK | `tsc -b && vite build` completado en `23.93s` (`dist/index.html`, `dist/assets/index-CN-KbJ46.css`, `dist/assets/index-Blq8VRDW.js`), 0 errores |
| `npm run lint` | EJECUTADO-OK | `oxlint` finalizó con `0 errors` (`461 warnings`) sobre 136 archivos |
| Sin `$1.423.500` en guía Cowork | EJECUTADO-OK | Reemplazado por `$1.750.905` en `GUIA_Y_PROTOCOLO_PRUEBA_COWORK.md` |
| Sin referencias `.png` rotas en `index.html` / `src/` | EJECUTADO-OK | Búsqueda `sanjuanes/.*\.png` en `index.html` y `src/` devolvió 0 coincidencias |

## Pruebas nuevas
No se crearon archivos en `src/core/engines/__tests__/` en esta sesión (la suite `src/core/engines/__tests__/SecopIncidentsSimulatorEngine.test.ts` con 4 pruebas ya se encontraba presente en el repositorio y pasó en `npm test`).

## Desacuerdos o riesgos
- Se mantiene pendiente la verificación humana de cifras legales (`H-005` en `HALLAZGOS.md`: UVT 2026, Art. 4 Ley 1882, 50 % Art. 40 Ley 80 y plazos).
- Fuera de `src/`, `vista_previa_procuresim_vanilla.html` aún conserva referencias manuales a `1423500` (no tocado en esta ronda por estar fuera del alcance de `PROMPT_001`).

## Respaldo
`_respaldo_antes_ronda001/ContractFlowchartView.tsx` con la copia previa de `src/modules/flowchart/ContractFlowchartView.tsx`.
