import { describe, it, expect } from 'vitest';
import {
  ScoringFormulasEngine,
  type MetodoCalificacionEconomica,
  type OfertaSimulada
} from '../ScoringFormulasEngine';
import { SMMLV_2026 } from '../../domain/constants';

const crearOferta = (overrides: Partial<OfertaSimulada> = {}): OfertaSimulada => ({
  id: 'of-1',
  nombreProponente: 'Proponente 1',
  valorOfertado: 90_000_000,
  esMiPyme: false,
  esEmpresaMujeres: false,
  empleadosDiscapacidad: false,
  industriaNacional: false,
  puntajeCalidadTecnica: 20,
  habilitado: true,
  ...overrides
});

describe('ScoringFormulasEngine — Calificación económica, K-Residual y Sorteo', () => {
  it('retorna arreglo vacío si no hay ofertas o todas están inhabilitadas / > PO', () => {
    const resVacio = ScoringFormulasEngine.simularCalificacionEconomica([], 100_000_000, 'MENOR_PRECIO');
    expect(resVacio.ofertasCalificadas).toHaveLength(0);

    const resTodasInvalidas = ScoringFormulasEngine.simularCalificacionEconomica(
      [
        crearOferta({ id: '1', habilitado: false }),
        crearOferta({ id: '2', valorOfertado: 120_000_000 })
      ],
      100_000_000,
      'MEDIA_ARITMETICA_SIMPLE'
    );
    expect(resTodasInvalidas.ofertasCalificadas).toHaveLength(0);
  });

  it('rechaza oferta habilitada con valorOfertado <= 0 en MENOR_PRECIO sin producir Infinity', () => {
    const res = ScoringFormulasEngine.simularCalificacionEconomica(
      [
        crearOferta({ id: '1', nombreProponente: 'Cero', valorOfertado: 0, habilitado: true }),
        crearOferta({ id: '2', nombreProponente: 'Válida', valorOfertado: 80_000_000, habilitado: true })
      ],
      100_000_000,
      'MENOR_PRECIO'
    );

    const cero = res.ofertasCalificadas.find((o) => o.ofertaId === '1');
    const valida = res.ofertasCalificadas.find((o) => o.ofertaId === '2');
    expect(cero?.posicion).toBe(999);
    expect(cero?.puntajeEconomico).toBe(0);
    expect(Number.isFinite(cero?.puntajeTotal)).toBe(true);
    expect(valida?.posicion).toBe(1);
    expect(valida?.puntajeEconomico).toBe(60);
  });

  it('respeta puntajeCalidadTecnica = 0 sin reemplazarlo por 20', () => {
    const res = ScoringFormulasEngine.simularCalificacionEconomica(
      [crearOferta({ id: '1', puntajeCalidadTecnica: 0 })],
      100_000_000,
      'MENOR_PRECIO'
    );
    expect(res.ofertasCalificadas[0].puntajeCalidad).toBe(0);
    expect(res.ofertasCalificadas[0].puntajeTotal).toBe(60);
  });

  it('evita NaN/Infinity en MEDIA_ARITMETICA_ALTA_TRM cuando factorTRMAleatorio === -1', () => {
    const res = ScoringFormulasEngine.simularCalificacionEconomica(
      [crearOferta({ id: '1', valorOfertado: 90_000_000 })],
      100_000_000,
      'MEDIA_ARITMETICA_ALTA_TRM',
      60,
      -1
    );
    expect(res.mediaOCalculoBase).toBe(0);
    expect(res.ofertasCalificadas[0].puntajeEconomico).toBe(0);
    expect(Number.isFinite(res.ofertasCalificadas[0].puntajeTotal)).toBe(true);
  });

  it('calcula los 6 métodos de calificación económica sin errores', () => {
    const ofertas = [
      crearOferta({ id: '1', valorOfertado: 85_000_000 }),
      crearOferta({ id: '2', valorOfertado: 90_000_000 }),
      crearOferta({ id: '3', valorOfertado: 95_000_000 })
    ];
    const metodos: MetodoCalificacionEconomica[] = [
      'MEDIA_ARITMETICA_SIMPLE',
      'MEDIA_ARITMETICA_ALTA_TRM',
      'MEDIA_GEOMETRICA',
      'MEDIA_PONDERADA_PRESUPUESTO',
      'MEDIANA_VALOR_ABSOLUTO',
      'MENOR_PRECIO'
    ];

    for (const metodo of metodos) {
      const res = ScoringFormulasEngine.simularCalificacionEconomica(ofertas, 100_000_000, metodo);
      expect(res.metodo).toBe(metodo);
      expect(res.ofertasCalificadas).toHaveLength(3);
      expect(res.mediaOCalculoBase).toBeGreaterThan(0);
      expect(res.ofertasCalificadas[0].posicion).toBe(1);
    }
  });

  it('aplica la prelación completa de desempate (MiPyme -> Mujeres -> Discapacidad -> Técnico -> Económico)', () => {
    // Mismo puntaje total manipulando combinaciones o verificando orden cuando empatan exactamente en puntajeTotal
    const oA = crearOferta({
      id: 'a',
      nombreProponente: 'A-Normal',
      valorOfertado: 90_000_000,
      puntajeCalidadTecnica: 20,
      industriaNacional: false,
      esMiPyme: false,
      esEmpresaMujeres: false,
      empleadosDiscapacidad: false
    }); // 60 + 20 = 80
    const oB = crearOferta({
      id: 'b',
      nombreProponente: 'B-MiPyme',
      valorOfertado: 90_000_000,
      puntajeCalidadTecnica: 15,
      esMiPyme: true // +5 -> 60 + 15 + 5 = 80
    });
    const res1 = ScoringFormulasEngine.simularCalificacionEconomica([oA, oB], 100_000_000, 'MENOR_PRECIO');
    expect(res1.ofertasCalificadas[0].ofertaId).toBe('b');

    // Empate sin MiPyme: Empresas de Mujeres (3 pts) vs Discapacidad (2 pts) + 1 pt calidad -> ambos 80
    const oMuj = crearOferta({
      id: 'muj',
      valorOfertado: 90_000_000,
      puntajeCalidadTecnica: 17,
      esEmpresaMujeres: true // 60 + 17 + 3 = 80
    });
    const oDisc = crearOferta({
      id: 'disc',
      valorOfertado: 90_000_000,
      puntajeCalidadTecnica: 18,
      empleadosDiscapacidad: true // 60 + 18 + 2 = 80
    });
    const res2 = ScoringFormulasEngine.simularCalificacionEconomica([oDisc, oMuj], 100_000_000, 'MENOR_PRECIO');
    expect(res2.ofertasCalificadas[0].ofertaId).toBe('muj');

    // Empate solo calidad técnica vs industria nacional (ambos 80)
    const oTec = crearOferta({
      id: 'tec',
      valorOfertado: 90_000_000,
      puntajeCalidadTecnica: 20,
      industriaNacional: false // 60 + 20 = 80
    });
    const oInd = crearOferta({
      id: 'ind',
      valorOfertado: 90_000_000,
      puntajeCalidadTecnica: 10,
      industriaNacional: true // 60 + 10 + 10 = 80
    });
    const res3 = ScoringFormulasEngine.simularCalificacionEconomica([oInd, oTec], 100_000_000, 'MENOR_PRECIO');
    expect(res3.ofertasCalificadas[0].ofertaId).toBe('tec');
  });

  it('extrae dígitos de TRM correctamente en decimales, enteros, 1 dígito y NaN', () => {
    expect(ScoringFormulasEngine.extraerDigitosTRM(4185.0)).toBe(85);
    expect(ScoringFormulasEngine.extraerDigitosTRM(4185.5)).toBe(50);
    expect(ScoringFormulasEngine.extraerDigitosTRM(5)).toBe(5);
    expect(ScoringFormulasEngine.extraerDigitosTRM(Number.NaN)).toBe(0);
    expect(ScoringFormulasEngine.extraerDigitosTRM(-100)).toBe(0);
  });

  it('mapea todos los bordes de obtenerMetodoSegunDigitos (0..99 y fuera de rango)', () => {
    expect(ScoringFormulasEngine.obtenerMetodoSegunDigitos(-5).metodo).toBe('MEDIA_ARITMETICA_SIMPLE');
    expect(ScoringFormulasEngine.obtenerMetodoSegunDigitos(0).metodo).toBe('MEDIA_ARITMETICA_SIMPLE');
    expect(ScoringFormulasEngine.obtenerMetodoSegunDigitos(16).metodo).toBe('MEDIA_ARITMETICA_SIMPLE');
    expect(ScoringFormulasEngine.obtenerMetodoSegunDigitos(17).metodo).toBe('MEDIA_ARITMETICA_ALTA_TRM');
    expect(ScoringFormulasEngine.obtenerMetodoSegunDigitos(33).metodo).toBe('MEDIA_ARITMETICA_ALTA_TRM');
    expect(ScoringFormulasEngine.obtenerMetodoSegunDigitos(34).metodo).toBe('MEDIA_GEOMETRICA');
    expect(ScoringFormulasEngine.obtenerMetodoSegunDigitos(50).metodo).toBe('MEDIA_GEOMETRICA');
    expect(ScoringFormulasEngine.obtenerMetodoSegunDigitos(51).metodo).toBe('MEDIA_PONDERADA_PRESUPUESTO');
    expect(ScoringFormulasEngine.obtenerMetodoSegunDigitos(67).metodo).toBe('MEDIA_PONDERADA_PRESUPUESTO');
    expect(ScoringFormulasEngine.obtenerMetodoSegunDigitos(68).metodo).toBe('MEDIANA_VALOR_ABSOLUTO');
    expect(ScoringFormulasEngine.obtenerMetodoSegunDigitos(84).metodo).toBe('MEDIANA_VALOR_ABSOLUTO');
    expect(ScoringFormulasEngine.obtenerMetodoSegunDigitos(85).metodo).toBe('MENOR_PRECIO');
    expect(ScoringFormulasEngine.obtenerMetodoSegunDigitos(99).metodo).toBe('MENOR_PRECIO');
    expect(ScoringFormulasEngine.obtenerMetodoSegunDigitos(150).metodo).toBe('MENOR_PRECIO');
    expect(ScoringFormulasEngine.obtenerMetodoSegunDigitos(Number.NaN).metodo).toBe('MEDIA_ARITMETICA_SIMPLE');
  });

  it('acota balotaFijada en sortearBalotaEnAudiencia para 0, 1..6 y 7', () => {
    const b0 = ScoringFormulasEngine.sortearBalotaEnAudiencia(0);
    expect(b0.balota).toBe(1);
    expect(b0.metodo).toBe('MEDIA_ARITMETICA_SIMPLE');

    const b6 = ScoringFormulasEngine.sortearBalotaEnAudiencia(6);
    expect(b6.balota).toBe(6);
    expect(b6.metodo).toBe('MENOR_PRECIO');

    const b7 = ScoringFormulasEngine.sortearBalotaEnAudiencia(7);
    expect(b7.balota).toBe(6);
    expect(b7.metodo).toBe('MENOR_PRECIO');
  });

  it('calcula K-Residual protegiendo SCE > capacidad, smmlvValorCOP <= 0 y valores NaN/negativos', () => {
    const resAltoSCE = ScoringFormulasEngine.calcularKResidual({
      experienciaSMMLV: 5000,
      capacidadFinancieraLiquidez: 2.5,
      profesionalesTecnicos: 10,
      ingresosOperacionalesSMMLV: 10000,
      saldosContratosEnEjecucionCOP: 999_999_999_999,
      smmlvValorCOP: 0
    });
    expect(resAltoSCE.capacidadContratacionCOP).toBe(Math.round(10000 * SMMLV_2026 * 1.5));
    expect(resAltoSCE.kResidualTotalCOP).toBe(0);

    const resNegativos = ScoringFormulasEngine.calcularKResidual({
      experienciaSMMLV: -100,
      capacidadFinancieraLiquidez: Number.NaN,
      profesionalesTecnicos: -2,
      ingresosOperacionalesSMMLV: -50,
      saldosContratosEnEjecucionCOP: -1000,
      smmlvValorCOP: -1
    });
    expect(resNegativos.puntajeE).toBe(0);
    expect(resNegativos.puntajeCF).toBe(0);
    expect(resNegativos.kResidualTotalCOP).toBe(0);
  });

  it('no nombra ganadora a una oferta rechazada en redactarActaAdjudicacionOficial', () => {
    const resultadoSinGanadora = ScoringFormulasEngine.simularCalificacionEconomica(
      [crearOferta({ id: '1', nombreProponente: 'Rechazada S.A.', habilitado: false })],
      100_000_000,
      'MENOR_PRECIO'
    );
    // Incluso si se pasara manualmente una oferta con posicion 999
    resultadoSinGanadora.ofertasCalificadas.push({
      ofertaId: '1',
      nombreProponente: 'Rechazada Manual',
      valorOfertado: 120_000_000,
      puntajeEconomico: 0,
      puntajeCalidad: 0,
      puntajeIndustriaNacional: 0,
      puntajeDiscapacidad: 0,
      puntajeMiPyme: 0,
      puntajeMujeres: 0,
      puntajeTotal: 0,
      posicion: 999,
      esPrecioArtificialmenteBajo: false,
      diferenciaConMediaOMediana: 0,
      detallesCalculo: 'Rechazada'
    });

    const acta = ScoringFormulasEngine.redactarActaAdjudicacionOficial(
      {
        numeroProceso: 'LP-001-2026',
        objeto: 'Construcción de colegio',
        entidadNombre: 'Alcaldía Municipal',
        presupuestoOficial: 100_000_000
      },
      resultadoSinGanadora,
      'Balota',
      6
    );
    expect(acta).toContain('"N/A"');
    expect(acta).not.toContain('"Rechazada Manual"');
  });
});
