# OBJETIVOS.md — ProcureSim v2.0
**Metas, Principios y Criterios Rectores**  
*Definidos por Carmelo (Sanjuanés Soluciones S.A.S.) — Protocolo vinculante del proyecto.*

---

## 🏛️ 1. Declaración de Misión y Propósito

**ProcureSim** es el simulador y entrenador interactivo de referencia para la contratación pública y las licitaciones en Colombia. Su propósito es capacitar con rigor, serenidad y realismo a:
1. **Compradores Públicos (Ruta «Compro»):** Funcionarios, ordenadores del gasto, estructuradores y supervisores de entidades estatales.
2. **Proponentes y Contratistas (Ruta «Vendo»):** Empresas, Mipymes, firmas de ingeniería, proveedores y consorcios que compiten por contratos del Estado.

El simulador no es un formulario burocrático ni una herramienta estática; es un entorno pedagógico inteligente y de divulgación progresiva que enseña a dominar la complejidad legal, contractual y operativa sin angustia.

---

## 🕊️ 2. Principios Rectores Inviolables

Todo código, interfaz, motor de cálculo, caso simulado y decisión de los agentes debe regirse de manera irrestricta por estos siete principios:

### I. «Tu complejidad, no la mía» (Cero Fontanería Técnica en Pantalla)
* Al usuario **jamás** se le muestra la arquitectura interna del software (steppers saturados, contadores innecesarios, insignias técnicas defensivas como «escudo preventivo activo» o alertas sobre la base de datos).
* La pantalla le pertenece por entero a la realidad del usuario: su entidad, su licitación, sus riesgos y sus decisiones.
* Toda la inteligencia de auditoría, cálculo matemático y validación jurídica opera en silencio.

### II. Cadencia Humana y Divulgación Progresiva
* **Cero volcado masivo (anti form-dumping):** Prohibido presentar formularios de 20 o 30 campos juntos.
* **Una pregunta a la vez:** Espacio blanco inmaculado, respirable, luminoso y centrado. La siguiente pregunta emerge únicamente cuando la persona ha completado la anterior a su propio ritmo.

### III. Complementación Inteligente y Aprobación Soberana
* La plataforma investiga y complementa datos oficiales en silencio (NIT, DANE, códigos UNSPSC, topes presupuestales, regímenes especiales).
* **El usuario retiene siempre el control soberano:** Jamás se impone un dato sin consultar. Siempre se presenta limpio con la pregunta:  
  *«Encontré esta información oficial para tu entidad/proceso. ¿Estás de acuerdo o cambiamos algún dato?»*
* Solo con el visto bueno explícito del usuario el dato queda consolidado.

### IV. Honestidad Radical, Cero Alucinación y «El Recordatorio en la Esquina»
* **Prohibido inventar datos:** Si un dato contractual crítico no existe (número de CDP, fecha de disponibilidad, radicado o póliza), **está terminantemente prohibido inventarlo o simularlo**.
* **Pedagogía sin bloqueo:** Si el usuario no tiene el dato a la mano, no se le bloquea la simulación ni se le regaña. Se le explica con calidez su importancia legal y el dato pendiente viaja a una nota discreta en la esquina:  
  *📌 Pendiente por incorporar: Número y fecha de expedición del CDP.*

### V. Rigor Legal Colombiano sin Ficción Jurídica
* **Fuente única para cifras oficiales:** Todos los valores legales (SMMLV, UVT, topes) se importan exclusivamente de `src/core/domain/constants.ts`. Nunca se escriben a mano en vistas ni motores.
* **Calendario oficial exacto:** Aplicación estricta de la Ley Emiliani (Ley 51 de 1983) para plazos en días hábiles y festivos colombianos.
* **Normativa sustantiva innegociable:**
  * Ley 1882 de 2018 (Art. 4 corte de adendas 3 días antes del cierre; Art. 5 rechazo de pólizas extemporáneas).
  * Ley 2069 de 2020 y Decreto 1860 de 2021 (desempates obligatorios: BIC, Mipymes, mujeres, veteranos).
  * Ley 80 de 1993 y Ley 1150 de 2007 (cuantías según presupuesto anual de la entidad; tope del 50 % en adiciones del Art. 40; plazos de liquidación del Art. 11).
  * Estatuto Tributario Art. 462-1 (IVA calculado exclusivamente sobre la Utilidad en contratos de obra/servicios con AIU).
  * Código Penal Art. 410A (prevención activa de acuerdos restrictivos y cartelización).

### VI. Sin Montos Escritos a Mano en la Simulación
* Todo valor mostrado en cualquier escenario (ofertas de competidores, valores adjudicados, actas parciales, amortizaciones, retenciones y multas) debe derivarse matemáticamente del presupuesto oficial ingresado por el usuario.

### VII. «Sin Valor no hay Modalidad»
* Si el presupuesto del proceso no ha sido ingresado (`valorDefinido === false`), el sistema no asume ni adivina una modalidad contractual. Solicita el dato con claridad antes de trazar la ruta legal.

---

## 🎯 3. Metas Específicas por Eje de Trabajo

### Eje A: Ruta «Compro» (Estructuración y Gestión Contractual Pública)
1. **Flujo de 13 pasos depurado:** Desde la identificación de la entidad y necesidad hasta la liquidación final y cierre de expediente.
2. **Identificación universal:** Reconocimiento de entidades del orden nacional, territorial, corporaciones autónomas (CAR), hospitales (E.S.E.), empresas de servicios públicos (E.S.P.) y régimen especial con manual de contratación propio.
3. **Cálculo de cuantía por presupuesto anual de la entidad:** Aplicación fiel del Art. 2, numeral 2, literal b de la Ley 1150 de 2007 (rangos de 1.000, 850, 650, 450 y 280 SMMLV).
4. **Inyector de contingencias pedagógicas:** Práctica interactiva frente a situaciones reales (observaciones a pliegos, subsanaciones, pólizas expedidas fuera de tiempo, desempates normativos y presunta colusión).
5. **Control de ejecución y liquidación:** Validación estricta del tope del 50 % de adición contractual, cálculo de liquidación de común acuerdo y unilateral, y exportación de minutas Word con datos 100 % fidedignos.

### Eje B: Ruta «Vendo» (Licitaciones y Competitividad para Proveedores)
1. **Flujo de 28 pasos integral:** Cubre desde el análisis del mercado y perfilamiento hasta el cobro de actas y archivo del contrato en el banco de experiencia.
2. **Buscador de oportunidades en vivo:** Consulta real a datos abiertos de SECOP II con cálculo de índice de afinidad y capacidad residual del proponente.
3. **Línea de tiempo procesal dinámica:** Cálculo de hitos hábiles con alertas preventivas y exportación a calendario `.ics`.
4. **Módulo de consorcios y aliados con propósito ético:** Ficha de déficit de experiencia/financiero para definir el perfil de aliado requerido, sin intermediación de empresas ficticias y con alertas de libre competencia (Art. 410A C.P.).
5. **Generador de propuestas técnicas y económicas:** Elaboración asistida de minutas contractuales, balance de AIU y documentos de subsanación listos para radicar.

### Eje C: Batería Maestra de Casos Simulados (Auditoría Adversarial)
El simulador debe contar con una biblioteca de casos de entrenamiento precargados que abarque desde lo cotidiano hasta lo no convencional y de alta complejidad:
1. **Infraestructura masiva (APP):** Concesiones viales de cuarta y quinta generación con componente financiero complejo (> 1 billón COP).
2. **Transición energética y proyectos solares (FNCER):** Parques solares y eficiencia energética bajo Ley 1715 de 2014 con incentivos tributarios y licencias ambientales.
3. **Contratación con Organizaciones Sociales y JAC:** Convenios solidarios bajo la Ley 2166 de 2021 y decretos de contratación comunitaria.
4. **Convenios de Asociación y Cooperación con ESAL:** Régimen del Decreto 092 de 2017 y verificación de aportes mínimos y experiencia real.
5. **Contratos Interadministrativos y Detección de Riesgos:** Mitigación de triangulación contractual y cláusulas de transparencia de la Ley 2195 de 2022.
6. **Régimen Especial:** Contratación bajo derecho privado en Empresas Sociales del Estado (E.S.E.) y Empresas de Servicios Públicos Domiciliarios (E.S.P.).

### Eje D: Estabilidad Técnica, Automatización y Calidad
1. **Cero regresiones:** Cada nuevo paso o módulo debe preservar el funcionamiento de todo lo anterior.
2. **Pipelines verdes permanentes:**
   * `npm test` (Vitest): 100 % de suites aprobadas.
   * `npm run build` (TypeScript + Vite): 0 errores tipográficos o de empaquetado.
   * `npm run lint`: Limpieza de advertencias y cero errores bloqueantes.
3. **CI/CD activo:** Despliegue automatizado a GitHub Pages garantizando que solo versiones con pruebas aprobadas lleguen a producción.
4. **Auditorías de caja negra de Hermes:** Verificación sistemática en navegadores reales (escritorio y vista móvil 390×800), resistencia ante recarga F5, entradas hostiles y conservación de almacenamiento local (`localStorage`).

---

## 🚦 4. Criterios de Aceptación y Validación

Para que cualquier funcionalidad, pantalla o ajuste se considere **TERMINADO Y ACEPTADO**:

1. **Cumplimiento de Principios:** Superar la lista de chequeo de la *Interacción Humana Progresiva* (cero fontanería técnica, cadencia amable, soberanía del usuario, notas en la esquina para datos pendientes).
2. **Pruebas de Software:** Acompañado de su correspondiente prueba unitaria en `src/**/__tests__/` que valide casos límite (valores extremos, montos cero, entradas atípicas).
3. **Revisión de Coordinación:** Aprobación del informe técnico por Antigravity mediante `git diff`.
4. **Visto Bueno Humano Legal:** Revisión soberana de Carmelo para toda cifra, artículo normativo y plazo legal.
5. **Cierre de Ciclo en HALLAZGOS:** Ningún hallazgo reportado por Hermes o Antigravity se cierra sin la marca de `VERIFICADO` tras una auditoría real en el navegador.

---
*Aprobado y fijado como norte supremo para el desarrollo y entrenamiento de ProcureSim v2.0.*
