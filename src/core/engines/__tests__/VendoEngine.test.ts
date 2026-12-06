import { describe, it, expect } from 'vitest';
import {
  num,
  indicadores,
  coincideUnspsc,
  evaluarRequisitos,
  decisionGoNoGo,
  validarAlianza,
  calcularOferta,
  flujoCaja,
  evaluarAdicion,
  calcularMulta,
  sumarMeses,
  plazosLiquidacion
} from '../VendoEngine';
import { DATOS_VENDO_INICIALES, type DatosVendo } from '../../domain/vendo';

function crearDatos(overrides: Partial<DatosVendo> = {}): DatosVendo {
  return {
    ...DATOS_VENDO_INICIALES,
    checks: { ...DATOS_VENDO_INICIALES.checks, ...overrides.checks },
    campos: { ...DATOS_VENDO_INICIALES.campos, ...overrides.campos },
    contratos: overrides.contratos ?? [],
    riesgos: overrides.riesgos ?? {},
    observaciones: overrides.observaciones ?? {},
    tipoAlianza: overrides.tipoAlianza ?? '',
    miembros: overrides.miembros ?? [],
    partidas: overrides.partidas ?? [],
    actas: overrides.actas ?? []
  };
}

describe('VendoEngine — utilidades, indicadores y UNSPSC', () => {
  it('num() interpreta formatos colombianos con puntos de miles y coma decimal', () => {
    expect(num('1.250.000')).toBe(1250000);
    expect(num('$ 1.250,50')).toBeCloseTo(1250.5, 2);
    expect(num('')).toBeNaN();
    expect(num(undefined)).toBeNaN();
    expect(num('abc')).toBeNaN();
  });

  it('indicadores() calcula liquidez, endeudamiento, cobertura y capital de trabajo', () => {
    const ind = indicadores({
      f_ac: '300000000',
      f_pc: '150000000',
      f_at: '500000000',
      f_pt: '200000000',
      f_uo: '80000000',
      f_gi: '20000000'
    });
    expect(ind.liquidez).toBeCloseTo(2, 5);
    expect(ind.endeudamiento).toBeCloseTo(40, 5);
    expect(ind.cobertura).toBeCloseTo(4, 5);
    expect(ind.coberturaSinIntereses).toBe(false);
    expect(ind.capitalTrabajoCOP).toBe(150_000_000);
    expect(ind.patrimonioCOP).toBe(300_000_000);

    const sinIntereses = indicadores({ f_gi: '0', f_uo: '50000000' });
    expect(sinIntereses.cobertura).toBeNull();
    expect(sinIntereses.coberturaSinIntereses).toBe(true);
  });

  it('coincideUnspsc() compara los primeros 6 dígitos (tercer nivel)', () => {
    expect(coincideUnspsc('72101500', '72101599')).toBe(true);
    expect(coincideUnspsc('72.10.15.00', '721015')).toBe(true);
    expect(coincideUnspsc('72101500', '72101600')).toBe(false);
    expect(coincideUnspsc('', '72101500')).toBe(false);
  });
});

describe('VendoEngine — evaluarRequisitos, decisionGoNoGo y validarAlianza', () => {
  const listas = { habil: ['h1'], antec: ['a1'], jur: ['j1'] };

  it('decisionGoNoGo() incluye alertaK en PRESENTARSE_SOLO y BUSCAR_ALIANZA cuando falta r_k y crCOP < presupuesto', () => {
    // Capacidad residual baja: k_co pequeño frente a p_presupuesto = 2.000 millones
    const base = {
      checks: { h1: 'SI' as const, a1: 'SI' as const, j1: 'SI' as const },
      campos: {
        f_ac: '400000000',
        f_pc: '100000000',
        r_liq: '1.5',
        k_co: '500000000',
        k_e: '100',
        k_ct: '100',
        k_cf: '100',
        k_sce: '0',
        p_presupuesto: '5000000000'
      }
    };

    const solo = decisionGoNoGo(crearDatos(base), listas);
    expect(solo.veredicto).toBe('PRESENTARSE_SOLO');
    expect(solo.razones.some((r) => r.includes('Ojo con la capacidad residual'))).toBe(true);

    const alianza = decisionGoNoGo(
      crearDatos({
        ...base,
        campos: { ...base.campos, r_liq: '5.0' } // liquidez 4.0 < 5.0 -> NO_CUMPLE
      }),
      listas
    );
    expect(alianza.veredicto).toBe('BUSCAR_ALIANZA');
    expect(alianza.razones.some((r) => r.includes('Ojo con la capacidad residual'))).toBe(true);
  });

  it('evaluarRequisitos() marca CUMPLE, NO_CUMPLE y FALTA según los datos', () => {
    const reqs = evaluarRequisitos(
      crearDatos({
        campos: { f_ac: '200', f_pc: '100', r_liq: '1.5', r_end: '50' }
      })
    );
    const liq = reqs.find((r) => r.id === 'liq');
    const end = reqs.find((r) => r.id === 'end');
    expect(liq?.estado).toBe('CUMPLE');
    expect(end?.estado).toBe('FALTA');
  });

  it('validarAlianza() exige al menos 2 miembros, 100%, 1 líder y actividades en unión temporal', () => {
    expect(validarAlianza([], '')).toEqual(['Elige si es consorcio o unión temporal.']);

    const avisos = validarAlianza(
      [
        { id: '1', razonSocial: 'A', nit: '1', porcentaje: 60, experienciaSMMLV: 10, esLider: true, actividades: '' },
        { id: '2', razonSocial: 'B', nit: '2', porcentaje: 30, experienciaSMMLV: 10, esLider: true, actividades: 'Obra' }
      ],
      'UNION_TEMPORAL'
    );
    expect(avisos).toHaveLength(3); // suma 90%, 2 líderes, actividades vacías
  });
});

describe('VendoEngine — oferta económica, flujo de caja, adiciones, multas y liquidación', () => {
  const partidas = [
    { id: 'p1', descripcion: 'Excavación', unidad: 'm3', cantidad: 10, materiales: 100_000, manoObra: 50_000, equipo: 20_000, transporte: 10_000 }
  ];

  it('calcularOferta() aplica IVA solo sobre la utilidad en OBRA y sobre el total en otros tipos, incluyendo estampillas y pólizas', () => {
    // factor 1 -> costoUnitario = 180.000, cd = 1.800.000
    const obra = calcularOferta(
      crearDatos({
        partidas,
        campos: { p_tipo: 'OBRA', o_factor: '1', o_a: '10', o_i: '5', o_u: '10', o_iva: '19', o_est: '2', o_contr: '5', o_pol: '1' }
      })
    );
    expect(obra).not.toBeNull();
    expect(obra!.costoDirecto).toBe(1_800_000);
    expect(obra!.valorAntesIVA).toBeCloseTo(2_250_000, 2);
    expect(obra!.ivaSoloUtilidad).toBe(true);
    // Utilidad = 10% de 1.800.000 = 180.000; IVA 19% = 34.200
    expect(obra!.iva).toBeCloseTo(34_200, 2);
    expect(obra!.estampillas).toBeCloseTo(45_000, 2);
    expect(obra!.contribucion).toBeCloseTo(112_500, 2);
    expect(obra!.polizas).toBeCloseTo(22_500, 2);
    expect(obra!.adicionales).toBeCloseTo(180_000, 2);
    expect(obra!.restoAIU).toBeCloseTo(270_000, 2);

    const suministro = calcularOferta(
      crearDatos({
        partidas,
        campos: { p_tipo: 'SUMINISTRO', o_factor: '1', o_a: '10', o_i: '5', o_u: '10', o_iva: '19' }
      })
    );
    expect(suministro!.ivaSoloUtilidad).toBe(false);
    expect(suministro!.iva).toBeCloseTo(2_250_000 * 0.19, 2);
  });

  it('flujoCaja() calcula anticipo, necesidad máxima de financiación (picoCOP) y costo financiero', () => {
    const fc = flujoCaja(
      crearDatos({
        partidas,
        campos: {
          p_tipo: 'OBRA',
          o_factor: '1',
          o_a: '10',
          o_i: '5',
          o_u: '10',
          o_iva: '19',
          fc_plazo: '4',
          fc_anticipo: '20',
          fc_dias: '60', // rezago = 2 meses
          fc_tasa: '2'
        }
      })
    );
    expect(fc).not.toBeNull();
    expect(fc!.acumulado).toHaveLength(7); // mes 0 .. 4+2
    expect(fc!.anticipoCOP).toBeGreaterThan(0);
    expect(fc!.picoCOP).toBeGreaterThan(0);
    expect(fc!.costoFinancieroCOP).toBeGreaterThan(0);
  });

  it('evaluarAdicion() respeta el tope legal del 50% (Art. 40 Ley 80 de 1993)', () => {
    const exacta = evaluarAdicion(100_000_000, 2026, 50_000_000);
    expect(exacta).not.toBeNull();
    expect(exacta!.pct).toBeCloseTo(50, 5);
    expect(exacta!.ok).toBe(true);
    expect(exacta!.maximoCOP).toBe(50_000_000);

    const excedida = evaluarAdicion(100_000_000, 2026, 50_000_001);
    expect(excedida!.ok).toBe(false);

    // Contrato de 2024 ($130M = 100 SMMLV de 2024) adicionado en 2026 (tope 50 SMMLV de 2026 = $87.545.250)
    const interanual = evaluarAdicion(130_000_000, 2024, 87_545_250, 2026);
    expect(interanual!.smmlvInicial).toBeCloseTo(100, 5);
    expect(interanual!.smmlvAdicion).toBeCloseTo(50, 5);
    expect(interanual!.ok).toBe(true);
    expect(interanual!.maximoCOP).toBe(87_545_250);

    expect(evaluarAdicion(0, 2026, 1000)).toBeNull();
  });

  it('calcularMulta() aplica el porcentaje diario y el tope máximo', () => {
    const sinTopeAlcanzado = calcularMulta(100_000_000, 0.5, 10, 10);
    expect(sinTopeAlcanzado).toEqual({ multa: 5_000_000, tope: 10_000_000, aplicaTope: false });

    const conTopeAlcanzado = calcularMulta(100_000_000, 1, 15, 10);
    expect(conTopeAlcanzado).toEqual({ multa: 10_000_000, tope: 10_000_000, aplicaTope: true });

    expect(calcularMulta(0, 1, 5, 10)).toBeNull();
  });

  it('sumarMeses() y plazosLiquidacion() calculan vencimientos ajustando fin de mes', () => {
    expect(sumarMeses('2026-01-31', 1)).toBe('2026-02-28');
    expect(sumarMeses('2024-01-31', 1)).toBe('2024-02-29');
    expect(sumarMeses('2026-01-15', 1201)).toBe('');
    expect(sumarMeses('invalida', 4)).toBe('');

    expect(plazosLiquidacion('2026-06-30')).toEqual({
      bilateralHasta: '2026-10-30',
      unilateralHasta: '2026-12-30'
    });
  });
});
