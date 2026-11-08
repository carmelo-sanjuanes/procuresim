import { describe, it, expect } from 'vitest';
import { DynamicRiskAndThresholdsEngine as Motor } from '../DynamicRiskAndThresholdsEngine';
import { SMMLV_2026 } from '../../domain/constants';

describe('Constantes', () => {
  it('SMMLV 2026 es $1.750.905 (Decreto 1469 de 2025)', () => {
    expect(SMMLV_2026).toBe(1750905);
  });
});

describe('DynamicRiskAndThresholdsEngine.calcularCuantia', () => {
  it('Licitación pública: $12.000 millones = 6.853,6 SMMLV', () => {
    const r = Motor.calcularCuantia(12_000_000_000);
    expect(r.valorDefinido).toBe(true);
    expect(r.smmlvCalculado).toBeCloseTo(6853.6, 1);
    expect(r.esMayorCuantia).toBe(true);
    expect(r.modalidadLegalSugerida).toContain('Licitación Pública');
  });

  it('Estrés: $85.000 millones = 48.546,3 SMMLV y sigue siendo licitación', () => {
    const r = Motor.calcularCuantia(85_000_000_000);
    expect(r.smmlvCalculado).toBeCloseTo(48546.3, 1);
    expect(r.esMayorCuantia).toBe(true);
  });

  it('Hallazgo: $1 no se muestra como 0 SMMLV', () => {
    const r = Motor.calcularCuantia(1);
    expect(r.valorDefinido).toBe(true);
    expect(r.smmlvCalculado).toBeGreaterThan(0);
    expect(r.esMinimaCuantia).toBe(true);
  });

  it.each([0, -5, NaN, Infinity, 1e20])('Hallazgo: valor %s => sin valor definido, sin modalidad asumida', (v) => {
    const r = Motor.calcularCuantia(v as number);
    expect(r.valorDefinido).toBe(false);
    expect(r.esMinimaCuantia).toBe(false);
    expect(r.esMenorCuantia).toBe(false);
    expect(r.esMayorCuantia).toBe(false);
    expect(r.modalidadLegalSugerida).toContain('Por definir');
  });

  it('Entrada indefinida/nula no rompe el motor', () => {
    expect(() => Motor.calcularCuantia(undefined as unknown as number)).not.toThrow();
    expect(Motor.calcularCuantia(null as unknown as number).valorDefinido).toBe(false);
  });

  it('Exactamente un tramo por valor definido (mínima, menor o mayor)', () => {
    for (const v of [1, 49_000_000, 50_000_000, 400_000_000, 500_000_000_000, 12_000_000_000]) {
      const r = Motor.calcularCuantia(v);
      expect([r.esMinimaCuantia, r.esMenorCuantia, r.esMayorCuantia].filter(Boolean)).toHaveLength(1);
    }
  });

  it('Manual propio: con valor positivo queda definido', () => {
    const r = Motor.calcularCuantia(200_000_000, 'Régimen Especial', 'MANUAL_PROPIO');
    expect(r.valorDefinido).toBe(true);
  });
});
