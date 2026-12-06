# HALLAZGOS — ProcureSim

Estados: `ABIERTO` → `CORREGIDO` (Claude) → `VERIFICADO` (Hermes en la siguiente auditoría).
Clasificación: *menor* (lo corrige Claude directo) o *funcional* (pasa a Antigravity vía PROMPT).

| ID | Sev. | Clase | Área | Hallazgo | Estado |
|---|---|---|---|---|---|
| H-001 | Media | menor | Compro · Evaluación | Oferta del Consorcio Andino fija en $405.000.000 sin relación con el presupuesto | VERIFICADO (navegador 2026-12-05: $12.150M sobre $12.000M) |
| H-002 | Baja | menor | Compro · Cuantía | $1 se mostraba como «0 SMMLV» | VERIFICADO (navegador 2026-12-05: `< 0,1 SMMLV`) |
| H-003 | Media | menor | Compro · Cuantía | Valor vacío o $0 se clasificaba como Mínima Cuantía y la «Ruta adoptada» aparecía completa | VERIFICADO (navegador 2026-12-05: pide valor, no asume modalidad) |
| H-004 | Media | menor | Legal | Guía Cowork usa SMMLV 2026 desactualizado ($1.423.500; vigente $1.750.905) y «Opción A: La Trampa» | VERIFICADO (ronda 001 + Paso 10 neutro en navegador) |
| H-005 | Media | menor | Legal | UVT ($52.374) centralizada; adición 50% en SMMLV unificada en `VendoEngine` (Art. 40 Ley 80); corte de adendas unificado a Art. 2.2.1.1.2.2.1 Dcto 1082; plazos supletivos precisados (Art. 11 Ley 1150, Art. 2.2.1.1.1.5.1 Dcto 1082) | CORREGIDO (pendiente visto bueno final humano) |
| H-006 | — | — | QA | Consola limpia (0 errores), móvil 390×800, F5, cerrar/reabrir pestaña, segundo expediente, entrada hostil, ruta Vendo 1–28 y casos C2+ (APP, Solar FNCER, ESAL, Interadministrativo) | VERIFICADO (navegador 2026-12-05 y 2026-12-06) |
