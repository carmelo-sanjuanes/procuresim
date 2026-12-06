import { describe, it, expect } from 'vitest';
import { AbnormallyLowPriceEngine } from '../AbnormallyLowPriceEngine';

describe('AbnormallyLowPriceEngine — Detección de precios artificialmente bajos', () => {
  it('lanza error si no hay ofertas o si el presupuesto oficial es <= 0 o NaN', () => {
    expect(() => AbnormallyLowPriceEngine.analizarPrecios(100_000_000, [])).toThrow(
      'Se requiere al menos una oferta'
    );
    expect(() =>
      AbnormallyLowPriceEngine.analizarPrecios(0, [{ id: '1', nombre: 'A', valor: 50_000_000 }])
    ).toThrow('presupuesto oficial');
    expect(() =>
      AbnormallyLowPriceEngine.analizarPrecios(-10, [{ id: '1', nombre: 'A', valor: 50_000_000 }])
    ).toThrow('presupuesto oficial');
    expect(() =>
      AbnormallyLowPriceEngine.analizarPrecios(Number.NaN, [{ id: '1', nombre: 'A', valor: 50_000_000 }])
    ).toThrow('presupuesto oficial');
  });

  it('lanza error ante ofertas con valor NaN o negativo', () => {
    expect(() =>
      AbnormallyLowPriceEngine.analizarPrecios(100_000_000, [
        { id: '1', nombre: 'Inválida', valor: Number.NaN }
      ])
    ).toThrow('no es válido');

    expect(() =>
      AbnormallyLowPriceEngine.analizarPrecios(100_000_000, [
        { id: '1', nombre: 'Negativa', valor: -5_000_000 }
      ])
    ).toThrow('no es válido');
  });

  it('detecta como sospechosa una única oferta (n=1) por debajo del 75% del PO', () => {
    const resBajo = AbnormallyLowPriceEngine.analizarPrecios(100_000_000, [
      { id: '1', nombre: 'Única Baja', valor: 70_000_000 }
    ]);
    expect(resBajo.umbralSospechaInferiorCOP).toBe(75_000_000);
    expect(resBajo.ofertasSospechosas).toBe(1);
    expect(resBajo.ofertasAnalizadas[0].esSospechosa).toBe(true);
    expect(resBajo.ofertasAnalizadas[0].evaluacionComite).toBe('EN_REVISION');

    const resNormal = AbnormallyLowPriceEngine.analizarPrecios(100_000_000, [
      { id: '1', nombre: 'Única Normal', valor: 80_000_000 }
    ]);
    expect(resNormal.ofertasSospechosas).toBe(0);
    expect(resNormal.ofertasAnalizadas[0].esSospechosa).toBe(false);
  });

  it('evita NaN cuando media = 0 (valor = 0) y cuando desviacion = 0 (ofertas iguales)', () => {
    const resCero = AbnormallyLowPriceEngine.analizarPrecios(100_000_000, [
      { id: '1', nombre: 'Cero A', valor: 0 },
      { id: '2', nombre: 'Cero B', valor: 0 }
    ]);
    expect(resCero.mediaOfertas).toBe(0);
    expect(resCero.ofertasAnalizadas[0].desviacionFrenteAMediaPct).toBe(0);
    expect(Number.isNaN(resCero.ofertasAnalizadas[0].desviacionFrenteAMediaPct)).toBe(false);
    expect(resCero.ofertasAnalizadas[0].esSospechosa).toBe(true);

    const resIguales = AbnormallyLowPriceEngine.analizarPrecios(100_000_000, [
      { id: '1', nombre: 'A', valor: 90_000_000 },
      { id: '2', nombre: 'B', valor: 90_000_000 },
      { id: '3', nombre: 'C', valor: 90_000_000 }
    ]);
    expect(resIguales.desviacionEstandar).toBe(0);
    expect(resIguales.ofertasAnalizadas.every((o) => o.zScore === 0)).toBe(true);
    expect(resIguales.ofertasSospechosas).toBe(0);
  });

  it('compara umbrales media - 1.5*sd vs 0.75*PO y marca ofertas temerarias', () => {
    // Ofertas agrupadas cerca de 95M y una muy baja en 50M
    const res = AbnormallyLowPriceEngine.analizarPrecios(100_000_000, [
      { id: '1', nombre: 'Normal 1', valor: 96_000_000 },
      { id: '2', nombre: 'Normal 2', valor: 95_000_000 },
      { id: '3', nombre: 'Normal 3', valor: 94_000_000 },
      { id: '4', nombre: 'Normal 4', valor: 95_000_000 },
      { id: '5', nombre: 'Temeraria', valor: 50_000_000 }
    ]);

    expect(res.totalOfertas).toBe(5);
    expect(res.ofertasSospechosas).toBe(1);
    const temeraria = res.ofertasAnalizadas.find((o) => o.id === '5');
    expect(temeraria?.esSospechosa).toBe(true);
    expect(temeraria?.zScore).toBeLessThan(-1.5);
    expect(temeraria?.motivoAlerta).toContain('Z-Score');
    expect(res.requerimientoPlantillaOficial).toContain('Artículo 2.2.1.1.2.2.4');
  });
});
