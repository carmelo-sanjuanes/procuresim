import { describe, it, expect } from 'vitest';
import { ConsortiumEngine } from '../ConsortiumEngine';
import { SMMLV_2026 } from '../../domain/constants';
import type { AsociacionPlural, MiembroAsociacion } from '../../domain/types';

const crearMiembro = (overrides: Partial<MiembroAsociacion> = {}): MiembroAsociacion => ({
  id: 'm1',
  razonSocial: 'Constructora Alfa S.A.S.',
  nit: '900111222-1',
  representanteLegal: 'Ana Pérez',
  cedulaRepresentante: '52111222',
  porcentajeParticipacion: 50,
  compromisoObligaciones: 'Obra civil',
  aportesFinancierosCOP: 100_000_000,
  experienciaAportadaSMMLV: 500,
  esLider: true,
  activoCorriente: 300_000_000,
  pasivoCorriente: 100_000_000,
  activoTotal: 500_000_000,
  pasivoTotal: 200_000_000,
  patrimonio: 300_000_000,
  ...overrides
});

const crearAsociacion = (overrides: Partial<AsociacionPlural> = {}): AsociacionPlural => ({
  id: 'asoc-1',
  nombreAsociacion: 'Consorcio Vial 2026',
  tipo: 'CONSORCIO',
  objetoLicitacion: 'Mejoramiento de vía terciaria',
  representanteDesignado: 'Ana Pérez',
  cedulaRepresentante: '52111222',
  direccionSede: 'Calle 10 # 5-20',
  ciudad: 'Bogotá D.C.',
  emailNotificacion: 'contacto@consorcio.co',
  telefono: '3001234567',
  miembros: [
    crearMiembro({ id: 'm1', porcentajeParticipacion: 60 }),
    crearMiembro({ id: 'm2', razonSocial: 'Ingeniería Beta S.A.', nit: '900333444-5', porcentajeParticipacion: 40, esLider: false })
  ],
  porcentajeTotal: 100,
  esValido100Pct: true,
  indicadoresPonderados: {
    indiceLiquidez: 3,
    nivelEndeudamientoPct: 40,
    capitalTrabajoTotalCOP: 400_000_000,
    patrimonioTotalCOP: 600_000_000,
    experienciaTotalSMMLV: 1000
  },
  documentosGenerados: [],
  ...overrides
});

describe('ConsortiumEngine — Consolidación, Capacidad Residual e Inhabilidades', () => {
  it('maneja arreglo vacío de miembros sin NaN ni errores', () => {
    const res = ConsortiumEngine.calcularConsolidacion([]);
    expect(res.porcentajeTotal).toBe(0);
    expect(res.esValido100Pct).toBe(false);
    expect(res.indicadoresPonderados).toEqual({
      indiceLiquidez: 0,
      nivelEndeudamientoPct: 0,
      capitalTrabajoTotalCOP: 0,
      patrimonioTotalCOP: 0,
      experienciaTotalSMMLV: 0,
      capacidadResidualTotalSMMLV: 0
    });

    const cr = ConsortiumEngine.calcularCapacidadResidual([]);
    expect(cr.totalCOP).toBe(0);
    expect(cr.totalSMMLV).toBe(0);
    expect(cr.integrantesCalculados).toBe(0);
  });

  it('exige 100% exacto y rechaza sumas como 99.6 o 100.4', () => {
    const noventaYNueveSeis = ConsortiumEngine.calcularConsolidacion([
      crearMiembro({ id: 'm1', porcentajeParticipacion: 60 }),
      crearMiembro({ id: 'm2', porcentajeParticipacion: 39.6 })
    ]);
    expect(noventaYNueveSeis.porcentajeTotal).toBe(99.6);
    expect(noventaYNueveSeis.esValido100Pct).toBe(false);

    const cienPuntoCuatro = ConsortiumEngine.calcularConsolidacion([
      crearMiembro({ id: 'm1', porcentajeParticipacion: 60 }),
      crearMiembro({ id: 'm2', porcentajeParticipacion: 40.4 })
    ]);
    expect(cienPuntoCuatro.porcentajeTotal).toBe(100.4);
    expect(cienPuntoCuatro.esValido100Pct).toBe(false);

    const exacto = ConsortiumEngine.calcularConsolidacion([
      crearMiembro({ id: 'm1', porcentajeParticipacion: 33.33 }),
      crearMiembro({ id: 'm2', porcentajeParticipacion: 33.33 }),
      crearMiembro({ id: 'm3', porcentajeParticipacion: 33.34 })
    ]);
    expect(exacto.porcentajeTotal).toBe(100);
    expect(exacto.esValido100Pct).toBe(true);
  });

  it('aplica regla CCE para pasivoCorriente = 0 y activoTotal = 0', () => {
    const conActivosSinPasivo = ConsortiumEngine.calcularConsolidacion([
      crearMiembro({ activoCorriente: 100_000_000, pasivoCorriente: 0, activoTotal: 0, pasivoTotal: 0 })
    ]);
    expect(conActivosSinPasivo.indicadoresPonderados.indiceLiquidez).toBe(999);
    expect(conActivosSinPasivo.indicadoresPonderados.nivelEndeudamientoPct).toBe(0);

    const sinActivosNiPasivos = ConsortiumEngine.calcularConsolidacion([
      crearMiembro({ activoCorriente: 0, pasivoCorriente: 0, activoTotal: 0, pasivoTotal: 0 })
    ]);
    expect(sinActivosNiPasivos.indicadoresPonderados.indiceLiquidez).toBe(0);
    expect(sinActivosNiPasivos.indicadoresPonderados.nivelEndeudamientoPct).toBe(0);
  });

  it('acota la capacidad residual individual a >= 0 cuando SCE supera la capacidad', () => {
    const miembros: MiembroAsociacion[] = [
      crearMiembro({
        id: 'm1',
        razonSocial: 'Socio con SCE alto',
        ingresosOperacionalesMaxCOP: 1_000_000_000,
        puntosExperiencia: 100,
        puntosCapTecnica: 40,
        puntosCapFinanciera: 40, // suma = 180 -> 1.800M
        saldoContratosEjecucionCOP: 5_000_000_000 // SCE > 1.800M
      }),
      crearMiembro({
        id: 'm2',
        razonSocial: 'Socio sano',
        ingresosOperacionalesMaxCOP: 1_000_000_000,
        puntosExperiencia: 60,
        puntosCapTecnica: 20,
        puntosCapFinanciera: 20, // suma = 100 -> 1.000M
        saldoContratosEjecucionCOP: 0
      }),
      crearMiembro({
        id: 'm3',
        razonSocial: 'Socio sin CO',
        ingresosOperacionalesMaxCOP: 0
      })
    ];

    const cr = ConsortiumEngine.calcularCapacidadResidual(miembros);
    expect(cr.integrantesCalculados).toBe(2);
    expect(cr.porMiembro[0].crCOP).toBe(0);
    expect(cr.porMiembro[1].crCOP).toBe(1_000_000_000);
    expect(cr.porMiembro[2].crCOP).toBeNull();
    expect(cr.totalCOP).toBe(1_000_000_000);
    expect(cr.totalSMMLV).toBe(Number((1_000_000_000 / SMMLV_2026).toFixed(1)));
  });

  it('evalúa inhabilidad sobreviniente con ID ausente, 1 miembro y múltiples miembros', () => {
    const m1 = crearMiembro({ id: 'm1', razonSocial: 'Alfa S.A.S.', porcentajeParticipacion: 60 });
    const m2 = crearMiembro({ id: 'm2', razonSocial: 'Beta Ltda.', porcentajeParticipacion: 40 });

    const ausente = ConsortiumEngine.evaluarInhabilidadSobreviniente([m1, m2], 'inexistente');
    expect(ausente.aplica).toBe(false);
    expect(ausente.porcentajeACeder).toBe(0);
    expect(ausente.pasos).toHaveLength(0);

    const unico = ConsortiumEngine.evaluarInhabilidadSobreviniente([m1], 'm1');
    expect(unico.aplica).toBe(true);
    expect(unico.porcentajeACeder).toBe(60);
    expect(unico.remanente).toBe('sin otros integrantes');
    expect(unico.pasos.length).toBeGreaterThan(0);

    const plural = ConsortiumEngine.evaluarInhabilidadSobreviniente([m1, m2], 'm1');
    expect(plural.aplica).toBe(true);
    expect(plural.remanente).toContain('Beta Ltda.: 40%');
  });

  it('redacta los 4 tipos de documento de asociación (incluyendo Consorcio y Unión Temporal)', () => {
    const consorcio = crearAsociacion({ tipo: 'CONSORCIO' });
    const docCons = ConsortiumEngine.redactarDocumentoAsociacion(consorcio, 'DOCUMENTO_CONSTITUCION');
    expect(docCons).toContain('SOLIDARIA E ILIMITADAMENTE');
    expect(docCons).toContain('CONSORCIO VIAL 2026');

    const ut = crearAsociacion({ tipo: 'UNION_TEMPORAL', nombreAsociacion: 'UT Vial' });
    const docUT = ConsortiumEngine.redactarDocumentoAsociacion(ut, 'DOCUMENTO_CONSTITUCION');
    expect(docUT).toContain('SANCIONES por incumplimiento');
    expect(docUT).toContain('UT VIAL');

    const poder = ConsortiumEngine.redactarDocumentoAsociacion(consorcio, 'PODER_ESPECIAL');
    expect(poder).toContain('PODER ESPECIAL, AMPLIO Y SUFICIENTE');

    const nda = ConsortiumEngine.redactarDocumentoAsociacion(consorcio, 'ACUERDO_CONFIDENCIALIDAD');
    expect(nda).toContain('ACUERDO DE CONFIDENCIALIDAD');

    const mou = ConsortiumEngine.redactarDocumentoAsociacion(consorcio, 'MEMORANDO_ENTENDIMIENTO');
    expect(mou).toContain('MEMORANDO DE ENTENDIMIENTO');
  });
});
