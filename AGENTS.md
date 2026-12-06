# AGENTS.md — Protocolo de trabajo de ProcureSim (Antigravity · Claude · Hermes · Carmelo)

Proyecto: simulador/entrenador de contratación pública colombiana. React 19 + TypeScript + Vite + Tailwind + Zustand. Motores de negocio en `src/core/engines`, constantes en `src/core/domain/constants.ts`, flujos en `src/modules` (Compro: `flowchart/ContractFlowchartView.tsx`; Vendo: `vendo/`).

Documentos del protocolo: `OBJETIVOS.md` (metas, las fija Carmelo), `HALLAZGOS.md` (registro único de hallazgos), `coordinacion/` (prompts e informes numerados).

## Comandos (todos deben pasar antes de dar una tarea por terminada)
- `npm test` — pruebas (Vitest)
- `npm run build` — tipos y compilación
- `npm run lint`

## Ciclo de trabajo (vinculante)
1. **Antigravity** diseña y ejecuta las pruebas, detecta qué falta o falla y redacta `coordinacion/PROMPT_NNN.md` (plantilla en `coordinacion/PLANTILLA_PROMPT.md`).
2. **Claude** implementa el prompt (código y, si hace falta, pruebas nuevas), verifica `npm test` y `npm run build`, y entrega `coordinacion/INFORME_NNN.md` (plantilla en `coordinacion/PLANTILLA_INFORME.md`).
3. **Antigravity** revisa el informe y el `git diff`. Si no cumple el prompt, emite `PROMPT_NNN+1.md` con correcciones. Si cumple, lo marca «aceptado» y pasa a Carmelo.
4. **Carmelo** revisa y fusiona. Los datos legales los verifica él contra la fuente.
5. **Hermes** audita en el navegador, contra `OBJETIVOS.md`, de forma programada (nocturna o semanal sobre la URL pública de GitHub Pages) o cuando Carmelo la lance. Escribe `resultados_pruebas_hermes/AUDITORIA_AAAA-MM-DD.md` y actualiza `HALLAZGOS.md`.
6. **Clasificación de lo que reporta Hermes:**
   - *Bug menor* (texto, cifra, dato mal escrito, un valor fijo): lo corrige Claude directamente y lo reporta en un informe.
   - *Cambio funcional o de arquitectura*: pasa al paso 1 con Antigravity.

Estados de un hallazgo: `ABIERTO` (lo detecta Hermes o Antigravity) → `CORREGIDO` (Claude lo repara y lo informa) → `VERIFICADO` (Hermes confirma el cierre en la siguiente auditoría). Un hallazgo no se cierra sin pasar por `VERIFICADO`.

## Reparto de papeles
| Agente | Hace | No hace |
|---|---|---|
| **Antigravity** | Define y ejecuta pruebas, redacta prompts, revisa informes, desarrolla funcionalidad nueva en rama `agente/antigravity-AAAA-MM-DD`. | Fusionar a `master`; aceptar un informe sin correr `npm test` y `npm run build`. |
| **Claude** | Implementa los prompts, audita motores y textos legales, corrige bugs menores de Hermes, informa. | **Modificar pruebas de Antigravity para hacerlas pasar** (si cree que una prueba está mal, lo reporta en el informe y decide Antigravity); dar por verificado un dato legal. |
| **Hermes** | Auditoría de caja negra en navegador contra `OBJETIVOS.md`; informes y capturas. **Solo lectura sobre `src/`.** | Editar código, instalar paquetes, borrar archivos, marcar «OK» lo que no ejecutó. |
| **Carmelo** | Fija objetivos, verifica datos legales, fusiona. | — |

## Reglas para cualquier agente
1. **Una sola fuente para cifras legales:** SMMLV y demás constantes se importan de `src/core/domain/constants.ts`; nunca se escriben a mano.
2. **Sin montos escritos a mano en la simulación:** todo valor mostrado se deriva del presupuesto del usuario (`valorAdjudicado`, `valorSegundoOferente`, `valorTercerOferente`).
3. **Sin valor no hay modalidad:** si `valorDefinido === false`, la interfaz pide el dato; no asume ruta.
4. **Datos legales** (UVT, plazos, porcentajes, artículos): requieren verificación humana; marcar «verificar» y registrarlos en `HALLAZGOS.md`.
5. **No leer, copiar ni modificar** `.env*`, `_documentos_privados`, `.git`.
6. **Respaldo antes de editar** archivos grandes (`_respaldo_antes_rondaN`); cambios mínimos y localizados.
7. **Todo bug corregido lleva una prueba** en `src/**/__tests__/`.
8. **Trazabilidad:** cada cambio de Claude cita el `PROMPT_NNN` que lo originó.

## Reglas del informe (Hermes, Claude y Antigravity)
- Distinguir siempre: `EJECUTADO-OK`, `EJECUTADO-FALLA`, `NO VERIFICADO`. Nunca marcar «OK» lo que no se ejecutó.
- Fecha en hora de Bogotá (America/Bogota).
- Listar exactamente las capturas o archivos que existen.
- Los informes de Hermes se revisan por muestreo (al menos 1 de cada 3 al inicio) comparando con la aplicación.

## Límites del automatismo
- Claude actúa cuando se le entrega un `PROMPT_NNN.md` en una sesión; los archivos dejan el trabajo listo, pero no inician la sesión.
- Hermes programado necesita el gateway encendido; mientras no lo esté, la auditoría se lanza a mano.
