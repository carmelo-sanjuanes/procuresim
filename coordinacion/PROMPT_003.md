# PROMPT_003 — Corrección de typos normativos e inconsistencias numéricas en `casosSimuladosMaestros.ts`

- **Fecha / hora (Bogotá):** 2026-12-06 01:09
- **Origen:** Diagnóstico casos C2+ · `INFORME_002.md` (notas residuales sobre `casosSimuladosMaestros.ts`)
- **Tipo:** bug menor / datos y normativa

---

## Objetivo
Corregir los errores tipográficos/normativos y las inconsistencias numéricas y de coherencia entre `presupuestoCOP`, `objeto`, `enlace`, `items` y `criteriosPonderacion` en `src/mock-data/casosSimuladosMaestros.ts`, sin modificar los motores ni las pruebas de `src/core/engines/`.

---

## Contexto
En el diagnóstico sobre `src/mock-data/casosSimuladosMaestros.ts` se detectaron:
1. **Typos / errores normativos:**
   - `CASO-07` (línea 390): cita `Ley 1715/2099` (fusión errónea de Ley 1715 de 2014 y Ley 2099 de 2021).
   - `CASO-05` (línea 282): cita `Art. 15 Ley 142 de 1994` como régimen privado (corresponde al `Art. 31`).
   - `CASO-06` (línea 358): cita `Art. 76 Ley 1118 de 2006` (la ley tiene 8 artículos; el régimen privado de Ecopetrol es el `Art. 6`).
   - `CASO-09` (líneas 500 y 523): cita `Art. 50 Ley 2195 de 2022` para límite de subcontratación del 50% (el Art. 50 trata contabilidad por centros de costo; publicidad/documentos tipo en interadministrativos están en `Arts. 53 y 56`).
2. **Inconsistencias numéricas y de coherencia:**
   - `CASO-02`: `presupuestoCOP = 890.000.000`, ítems sumaban `895.350.000` (`+5.350.000`).
   - `CASO-04`: `presupuestoCOP = 1.250.000.000`, ítems sumaban `1.249.400.000` (`-600.000`).
   - `CASO-06`: `presupuestoCOP = 14.500.000.000`, ítems sumaban `14.499.999.700` (`-300` por redondeo).
   - `CASO-07`: `objeto` indica BESS de `10 MWh` pero `ITM-SOL-03` tenía `cantidad: 2` de `10 MWh / 5 MW` (`20 MWh`), y `enlace` omitía `FENOGE`.
   - `CASO-08`: `presupuestoCOP = 1.850.000.000.000` y `objeto` refiere `142 km`, pero ítems sumaban `1.342.100.000.000` y `50.2 km`.
   - `CASO-12`: `presupuestoCOP = 7.400.000.000`, ítems sumaban `7.405.000.000` (`+5.000.000`).
   - `casoAProcesoContratacion`: `criteriosPonderacion` sumaba `96` puntos (`60+20+10+1+5`), no `100`.

---

## Qué hacer
1. Corregir los 4 errores normativos en `CASO-05`, `CASO-06`, `CASO-07` y `CASO-09` dentro de `src/mock-data/casosSimuladosMaestros.ts`.
2. Ajustar `items` (y `enlace` en `CASO-07`) para que en todos los casos la sumatoria de `items` coincida exactamente con `presupuestoCOP` y sea coherente con el `objeto` (incluida la cobertura de `142 km` en `CASO-08` y `10 MWh` en `CASO-07`).
3. Ajustar `criteriosPonderacion` en `casoAProcesoContratacion` para que sume `100` puntos.
4. Documentar la ronda en `coordinacion/PROMPT_003.md`, `coordinacion/INFORME_003.md` y actualizar `coordinacion/README.md`.

---

## Archivos que se pueden tocar
- `src/mock-data/casosSimuladosMaestros.ts`
- `coordinacion/PROMPT_003.md`
- `coordinacion/INFORME_003.md`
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
- [ ] Cada uno de los 12 casos de `CASOS_SIMULADOS_MAESTROS` cumple `sum(cantidad * precioUnitarioEstimado) === presupuestoCOP`.
- [ ] `casoAProcesoContratacion` tiene `criteriosPonderacion` sumando `100`.
- [ ] Datos legales afectados y a verificar por Carmelo: citas de `Art. 31 Ley 142 de 1994` (`CASO-05`), `Art. 6 Ley 1118 de 2006` (`CASO-06`), `Ley 1715 de 2014 y Ley 2099 de 2021` (`CASO-07`) y `Arts. 53 y 56 Ley 2195 de 2022` / límite de subcontratación en convenios interadministrativos (`CASO-09`).
