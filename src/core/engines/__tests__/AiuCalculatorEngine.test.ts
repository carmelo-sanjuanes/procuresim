import { describe, it, expect } from 'vitest';
import { AiuCalculatorEngine } from '../AiuCalculatorEngine';

describe('AiuCalculatorEngine', () => {
  it('calcula Administración, Imprevistos, Utilidad e IVA del 19% exclusivamente sobre la Utilidad (Art. 462-1 E.T.)', () => {
    const resultado = AiuCalculatorEngine.calcular(
      {
        materialesCOP: 100_000_000,
        manoDeObraDirectaCOP: 50_000_000,
        factorPrestacionalPct: 52, // 50M * 1.52 = 76M
        equiposMaquinariaCOP: 14_000_000,
        transporteLogisticaCOP: 10_000_000
      },
      {
        administracionPct: 15,
        imprevistosPct: 3,
        utilidadPct: 5,
        tarifaIvaPct: 19
      }
    );

    // Costo directo: 100M + 76M + 14M + 10M = 200M
    expect(resultado.manoDeObraTotalConPrestacionesCOP).toBe(76_000_000);
    expect(resultado.costoDirectoTotalCOP).toBe(200_000_000);

    // AIU sobre 200M: A=30M (15%), I=6M (3%), U=10M (5%) -> Total AIU = 46M (23%)
    expect(resultado.valorAdministracionCOP).toBe(30_000_000);
    expect(resultado.valorImprevistosCOP).toBe(6_000_000);
    expect(resultado.valorUtilidadCOP).toBe(10_000_000);
    expect(resultado.valorTotalAIUCOP).toBe(46_000_000);
    expect(resultado.aiuTotalPct).toBe(23);

    // IVA Art. 462-1 E.T.: 19% únicamente sobre Utilidad (10M) = 1.9M
    expect(resultado.ivaSobreUtilidadLegalCOP).toBe(1_900_000);

    // IVA erróneo sobre subtotal (246M * 19% = 46.74M) y ahorro tributario
    expect(resultado.ivaTotalErroneoSiFueraSobreTotalCOP).toBe(46_740_000);
    expect(resultado.ahorroTributarioLegalCOP).toBe(44_840_000);

    // Precio total: 200M + 46M + 1.9M = 247.9M
    expect(resultado.precioTotalPropuestaEconomicaCOP).toBe(247_900_000);

    const sumaDesglose =
      resultado.desglosePorcentual.directoPct +
      resultado.desglosePorcentual.adminPct +
      resultado.desglosePorcentual.imprevistosPct +
      resultado.desglosePorcentual.utilidadPct +
      resultado.desglosePorcentual.ivaPct;
    expect(sumaDesglose).toBeCloseTo(100, 1);
  });

  it('retorna IVA legal en 0 cuando la Utilidad es 0% aunque existan costos directos y AIU', () => {
    const resultado = AiuCalculatorEngine.calcular(
      {
        materialesCOP: 80_000_000,
        manoDeObraDirectaCOP: 20_000_000,
        factorPrestacionalPct: 0,
        equiposMaquinariaCOP: 0,
        transporteLogisticaCOP: 0
      },
      {
        administracionPct: 10,
        imprevistosPct: 2,
        utilidadPct: 0,
        tarifaIvaPct: 19
      }
    );

    expect(resultado.costoDirectoTotalCOP).toBe(100_000_000);
    expect(resultado.valorUtilidadCOP).toBe(0);
    expect(resultado.ivaSobreUtilidadLegalCOP).toBe(0);
    expect(resultado.ivaTotalErroneoSiFueraSobreTotalCOP).toBe(Math.round(112_000_000 * 0.19));
    expect(resultado.precioTotalPropuestaEconomicaCOP).toBe(112_000_000);
  });

  it('maneja costos directos en 0 sin lanzar excepciones', () => {
    const resultado = AiuCalculatorEngine.calcular(
      {
        materialesCOP: 0,
        manoDeObraDirectaCOP: 0,
        factorPrestacionalPct: 52,
        equiposMaquinariaCOP: 0,
        transporteLogisticaCOP: 0
      },
      {
        administracionPct: 15,
        imprevistosPct: 3,
        utilidadPct: 5,
        tarifaIvaPct: 19
      }
    );

    expect(resultado.costoDirectoTotalCOP).toBe(0);
    expect(resultado.valorAdministracionCOP).toBe(0);
    expect(resultado.valorImprevistosCOP).toBe(0);
    expect(resultado.valorUtilidadCOP).toBe(0);
    expect(resultado.valorTotalAIUCOP).toBe(0);
    expect(resultado.ivaSobreUtilidadLegalCOP).toBe(0);
    expect(resultado.ahorroTributarioLegalCOP).toBe(0);
    expect(resultado.precioTotalPropuestaEconomicaCOP).toBe(0);
    expect(resultado.desglosePorcentual).toEqual({
      directoPct: 0,
      adminPct: 0,
      imprevistosPct: 0,
      utilidadPct: 0,
      ivaPct: 0
    });
  });

  it('maneja valores negativos de entrada sin lanzar excepciones y conserva proporcionalidad', () => {
    const resultado = AiuCalculatorEngine.calcular(
      {
        materialesCOP: -10_000_000,
        manoDeObraDirectaCOP: 0,
        factorPrestacionalPct: 0,
        equiposMaquinariaCOP: 0,
        transporteLogisticaCOP: 0
      },
      {
        administracionPct: 10,
        imprevistosPct: 5,
        utilidadPct: 5,
        tarifaIvaPct: 19
      }
    );

    expect(resultado.costoDirectoTotalCOP).toBe(-10_000_000);
    expect(resultado.valorAdministracionCOP).toBe(-1_000_000);
    expect(resultado.valorImprevistosCOP).toBe(-500_000);
    expect(resultado.valorUtilidadCOP).toBe(-500_000);
    expect(resultado.ivaSobreUtilidadLegalCOP).toBe(-95_000);
    expect(resultado.precioTotalPropuestaEconomicaCOP).toBe(-12_095_000);
  });
});
