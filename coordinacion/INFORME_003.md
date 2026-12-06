# INFORME_003 — responde a PROMPT_003

- **Fecha / hora (Bogotá):** 2026-12-06 01:10
- **Resultado:** cumplido

## Qué se hizo
1. **Correcciones normativas en `src/mock-data/casosSimuladosMaestros.ts`:**
   - `CASO-05` (línea 282): `Art. 15 Ley 142 de 1994` → `Art. 31 Ley 142 de 1994` (coherente con la línea 304).
   - `CASO-06` (línea 358): `Art. 76 Ley 1118 de 2006` → `Art. 6 Ley 1118 de 2006` (régimen privado de Ecopetrol).
   - `CASO-07` (línea 390): `Ley 1715/2099` → `Ley 1715 de 2014 y Ley 2099 de 2021` (coherente con la línea 412).
   - `CASO-09` (líneas 500 y 523): reemplazada la cita errónea de `Art. 50 Ley 2195 de 2022` por `Arts. 53 y 56 Ley 2195 de 2022` (publicidad, documentos tipo y control contra elusión mediante subcontratación excesiva).
2. **Correcciones numéricas y de coherencia en `src/mock-data/casosSimuladosMaestros.ts`:**
   - `CASO-02` (`ITM-OBR-03`): ajustado a `cantidad: 1400`, `precioUnitarioEstimado: 136000` (`$190.400.000`), totalizando `$890.000.000` exactos.
   - `CASO-04` (`ITM-TV-02`): ajustado a `cantidad: 4000`, `precioUnitarioEstimado: 155000` (`$620.000.000`), totalizando `$1.250.000.000` exactos.
   - `CASO-06` (`ITM-NDT-02`): ajustado a `cantidad: 25`, `precioUnitarioEstimado: 257000000` (`$6.425.000.000`), totalizando `$14.500.000.000` exactos sin error de redondeo.
   - `CASO-07`: actualizado `enlace` para incluir `FENOGE` (`CO1.NTC.LP-FENOGE-FNCER-002-2026`) y ajustado el detalle de `ITM-SOL-03` a `5 MWh / 2.5 MW` por unidad (`cantidad: 2` = `10 MWh / 5 MW`), consistente con el `objeto`.
   - `CASO-08`: ajustados `ITM-APP-01` (`45 km * $18.800M = $846.000M`), `ITM-APP-02` (`5 km * $99.600M = $498.000M`) y añadido `ITM-APP-03` (`92 km * $5.500M = $506.000M`), totalizando `142 km` y `$1.850.000.000.000` exactos.
   - `CASO-12` (`ITM-URG-02`): ajustado a `cantidad: 73000`, `precioUnitarioEstimado: 40000` (`$2.920.000.000`), totalizando `$7.400.000.000` exactos.
   - `casoAProcesoContratacion`: `puntajeTecnicoCalidad` ajustado de `20` a `24`, sumando `100` puntos (`60 + 24 + 10 + 1 + 5`).
3. **Trazabilidad (`coordinacion/`):**
   - Se crearon `coordinacion/PROMPT_003.md` e `INFORME_003.md` y se añadió la fila `003` en `coordinacion/README.md`.

## Archivos modificados / creados
| Archivo | Cambio |
|---|---|
| `src/mock-data/casosSimuladosMaestros.ts` | Corrección de citas normativas (`CASO-05`, `06`, `07`, `09`), cuadre exacto de `items` vs `presupuestoCOP` (`CASO-02`, `04`, `06`, `08`, `12`), coherencia BESS/enlace (`CASO-07`) y `criteriosPonderacion = 100` |
| `coordinacion/PROMPT_003.md` | Prompt de la ronda 003 creado |
| `coordinacion/INFORME_003.md` | Informe de la ronda 003 creado |
| `coordinacion/README.md` | Añadida fila de la ronda `003` |

## Verificación
| Criterio del prompt | Estado | Evidencia |
|---|---|---|
| `npm test` | EJECUTADO-OK | `Test Files 14 passed (14)`, `Tests 112 passed (112)` en `2.57s` |
| `npm run build` | EJECUTADO-OK | `tsc -b && vite build` completado en `5.27s` (`2017 modules transformed`, `dist/index.html`, `dist/assets/index-DiJvn7rT.css`, `dist/assets/index-BRh-Knpz.js`) |
| `npm run lint` | EJECUTADO-OK | `oxlint` finalizó con `0 errors` (`463 warnings` en 154 files) |
| Cuadre 12 casos y ponderación | EJECUTADO-OK | Script Node sobre `casosSimuladosMaestros.ts`: `diff= 0` en los 12 casos (`CASO-01` a `CASO-12`) y `criteriosPonderacion sum= 100` |

## Pruebas nuevas
No se crearon ni modificaron archivos en `src/core/engines/` ni `src/core/engines/__tests__/` (restricción expresa de no tocarlos).

## Desacuerdos o riesgos
- **Datos legales por verificar (Carmelo):** confirmar en `CASO-09` la referencia exacta que sustenta el umbral del 50% de subcontratación en convenios interadministrativos (se corrigió la cita errónea de `Art. 50 Ley 2195 de 2022` a `Arts. 53 y 56 Ley 2195 de 2022`), así como validar `Art. 31 Ley 142 de 1994` (`CASO-05`), `Art. 6 Ley 1118 de 2006` (`CASO-06`) y `Ley 1715 de 2014 / Ley 2099 de 2021` (`CASO-07`).

## Respaldo
`_respaldo_antes_ronda003/casosSimuladosMaestros.ts` con copia previa del archivo original.
