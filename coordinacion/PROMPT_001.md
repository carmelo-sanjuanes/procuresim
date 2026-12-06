# PROMPT_001 — Corrección H-004 (Guía Cowork y SMMLV) y Pruebas Unitarias de Blindaje

- **Fecha / hora (Bogotá):** 2026-11-13 22:55
- **Origen:** HALLAZGOS.md (H-004 y H-006) · OBJETIVOS.md (Principios V, VI y Eje D)
- **Tipo:** bug menor / prueba nueva / documentación técnica

---

## Objetivo
Actualizar la Guía de Cowork para alinearla al SMMLV 2026 legal vigente ($1.750.905) y a la pedagogía neutra de contingencias (Postura A / Postura B), e incorporar suites de pruebas unitarias en Vitest para blindar el motor de incidentes y los términos procesales de la Ley Emiliani.

---

## Contexto
1. En `HALLAZGOS.md`, el hallazgo **H-004** detectó que `resultados_pruebas_cowork/GUIA_Y_PROTOCOLO_PRUEBA_COWORK.md` aún menciona el SMMLV de $1.423.500 y pide al tester elegir «Opción A: Decisión Intuitiva Rápida (La Trampa)». La interfaz real de `ContractFlowchartView.tsx` ya fue modernizada a «Postura A» y «Postura B» con orden alternado para no delatar la respuesta correcta.
2. En **H-006** y el Eje D de `OBJETIVOS.md`, se requiere ampliar la cobertura de pruebas automatizadas en `src/core/engines/__tests__/` para verificar:
   - Que los 9 escenarios de contingencias de `SecopIncidentsSimulatorEngine` están completos, con fundamento normativo y sin textos vacíos.
   - Que el cálculo de plazos de traslado y firma respeta días hábiles oficiales de la Ley Emiliani.

---

## Qué hacer

1. **Actualizar `resultados_pruebas_cowork/GUIA_Y_PROTOCOLO_PRUEBA_COWORK.md`:**
   - Reemplazar cualquier mención de `$1.423.500` por `$1.750.905` (SMMLV 2026, Decreto 1469 de 2025).
   - Ajustar la instrucción del Paso 10 para que coincida con la interfaz: indicar al evaluador que elija la postura que acepta la póliza extemporánea (marcada como trampa procesal) y observe la advertencia del Art. 5 de la Ley 1882.
2. **Crear pruebas unitarias en `src/core/engines/__tests__/SecopIncidentsSimulatorEngine.test.ts`:**
   - Verificar que `listarIncidentes()` devuelve los 9 incidentes normativos.
   - Verificar que cada incidente cuenta con `posturaTrampa`, `posturaCorrecta`, `normativaYJurisprudencia` y `peligroJuridico` no vacíos.
   - Probar que el incidente `POLIZA_EXTEMPORANEA_LEY_1882` cita expresamente el Artículo 5 de la Ley 1882 de 2018.
3. **Verificar compilación y pruebas:**
   - Ejecutar `npm test` asegurando que pasen todas las pruebas (las 12 existentes + las nuevas).
   - Ejecutar `npm run build` verificando 0 errores de TypeScript y empaquetado.
4. **Entregar informe:**
   - Redactar `coordinacion/INFORME_001.md` siguiendo `coordinacion/PLANTILLA_INFORME.md`.
   - Actualizar el estado de la ronda 001 en `coordinacion/README.md`.
   - Cambiar en `HALLAZGOS.md` el estado de **H-004** a `CORREGIDO (ronda 001)`.

---

## Archivos que se pueden tocar
- `resultados_pruebas_cowork/GUIA_Y_PROTOCOLO_PRUEBA_COWORK.md`
- `src/core/engines/__tests__/SecopIncidentsSimulatorEngine.test.ts` (archivo nuevo de pruebas)
- `coordinacion/INFORME_001.md` (archivo nuevo)
- `coordinacion/README.md` (actualización de tabla)
- `HALLAZGOS.md` (actualización de estado H-004)

---

## Qué NO tocar
- Pruebas existentes en `src/core/engines/__tests__/DynamicRiskAndThresholdsEngine.test.ts`.
- Constantes legales en `src/core/domain/constants.ts` ($1.750.905 se mantiene).
- `.env*`, `.git`, `_documentos_privados`.

---

## Criterios de aceptación (verificables)
- [ ] `npm test` pasa con 100 % de éxito (incluyendo la nueva suite de incidentes).
- [ ] `npm run build` pasa con 0 errores.
- [ ] `GUIA_Y_PROTOCOLO_PRUEBA_COWORK.md` no contiene la cifra `$1.423.500`.
- [ ] `coordinacion/INFORME_001.md` creado con el detalle de archivos, comandos ejecutados y resultados reales.
