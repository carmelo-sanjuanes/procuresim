import { describe, it, expect } from 'vitest';
import { Packer } from 'docx';
import {
  ContractSettlementEngine,
  type ParametrosLiquidacionContrato
} from '../ContractSettlementEngine';
import {
  construirActaLiquidacion,
  type DatosActaLiquidacion
} from '../ActaLiquidacionEngine';

function baseLiquidacion(
  overrides: Partial<ParametrosLiquidacionContrato> = {}
): ParametrosLiquidacionContrato {
  return {
    numeroContrato: 'LP-2026-001',
    objetoContrato: 'Mantenimiento de infraestructura vial',
    nombreEntidad: 'Alcaldía Municipal',
    nombreContratista: 'Constructora Andina SAS',
    nitContratista: '900123456-1',
    supervisorInterventor: 'Ing. Laura Gómez',
    valorInicialCOP: 100_000_000,
    adicionesCOP: 20_000_000,
    valorTotalEjecutadoActasCOP: 110_000_000,
    anticipoDesembolsadoCOP: 30_000_000,
    anticipoAmortizadoCOP: 30_000_000,
    retencionesPracticadasCOP: 5_000_000,
    mayoresCantidadesReconocidasCOP: 0,
    multasDescontadasCOP: 0,
    tipoLiquidacion: 'BILATERAL_MUTUO_ACUERDO',
    incluyeSalvedades: false,
    ...overrides
  };
}

function baseActa(overrides: Partial<DatosActaLiquidacion> = {}): DatosActaLiquidacion {
  return {
    entidad: 'Secretaría de Infraestructura',
    nit: '899999001-1',
    contratista: 'Ingeniería del Norte SAS',
    objeto: 'Construcción de puente peatonal',
    numeroContrato: 'CTO-2026-045',
    valorContrato: 350_181_000,
    tipoLiquidacion: 'BILATERAL_MUTUO_ACUERDO',
    constanciaRecibo: 'Recibo a satisfacción según acta del 15 de octubre de 2026.',
    etiquetaTipologia: 'Obra pública',
    salvedades: '',
    supervisor: 'Carlos Ramírez',
    ...overrides
  };
}

describe('ContractSettlementEngine.liquidar', () => {
  it('calcula liquidación bilateral con saldo a favor del contratista y paz y salvo', () => {
    const res = ContractSettlementEngine.liquidar(baseLiquidacion());

    expect(res.valorTotalConvenidoCOP).toBe(120_000_000);
    expect(res.valorTotalEjecutadoCOP).toBe(110_000_000);
    expect(res.saldoLiberarPresupuestoCOP).toBe(10_000_000);
    expect(res.saldoAnticipoPendienteReintegrarCOP).toBe(0);
    expect(res.saldoLiquidacionAFavorContratistaCOP).toBe(75_000_000);
    expect(res.saldoLiquidacionAFavorEntidadCOP).toBe(0);
    expect(res.estadoPazYSalvo).toBe(true);
    expect(res.actaLiquidacionTextoOficial).toContain('ACTA DE LIQUIDACIÓN BILATERAL');
    expect(res.actaLiquidacionTextoOficial).toContain('paz y salvo recíproco');
  });

  it('calcula liquidación unilateral con saldo a favor de la entidad por anticipo pendiente y multas', () => {
    const res = ContractSettlementEngine.liquidar(
      baseLiquidacion({
        tipoLiquidacion: 'UNILATERAL_POR_RESOLUCION',
        valorTotalEjecutadoActasCOP: 40_000_000,
        anticipoDesembolsadoCOP: 50_000_000,
        anticipoAmortizadoCOP: 20_000_000,
        retencionesPracticadasCOP: 2_000_000,
        multasDescontadasCOP: 5_000_000
      })
    );

    expect(res.saldoAnticipoPendienteReintegrarCOP).toBe(30_000_000);
    // pagosPendientesBrutos = 40M - 20M = 20M; deducciones = 2M + 5M + 30M = 37M => entidad = 17M
    expect(res.saldoLiquidacionAFavorContratistaCOP).toBe(0);
    expect(res.saldoLiquidacionAFavorEntidadCOP).toBe(17_000_000);
    expect(res.estadoPazYSalvo).toBe(false);
    expect(res.actaLiquidacionTextoOficial).toContain('ACTA DE LIQUIDACIÓN UNILATERAL');
  });

  it('suma a favor de la entidad el exceso cuando anticipoAmortizadoCOP supera valorEjecutado', () => {
    const res = ContractSettlementEngine.liquidar(
      baseLiquidacion({
        valorInicialCOP: 100_000_000,
        adicionesCOP: 0,
        valorTotalEjecutadoActasCOP: 30_000_000,
        mayoresCantidadesReconocidasCOP: 0,
        anticipoDesembolsadoCOP: 50_000_000,
        anticipoAmortizadoCOP: 50_000_000,
        retencionesPracticadasCOP: 3_000_000,
        multasDescontadasCOP: 2_000_000
      })
    );

    // Exceso amortizado sobre ejecutado = 20M + retenciones 3M + multas 2M = 25M a favor entidad
    expect(res.saldoAnticipoPendienteReintegrarCOP).toBe(0);
    expect(res.saldoLiquidacionAFavorContratistaCOP).toBe(0);
    expect(res.saldoLiquidacionAFavorEntidadCOP).toBe(25_000_000);
    expect(res.estadoPazYSalvo).toBe(false);
  });

  it('desactiva paz y salvo cuando incluyeSalvedades es true e inserta texto predeterminado si falta', () => {
    const sinTexto = ContractSettlementEngine.liquidar(
      baseLiquidacion({ incluyeSalvedades: true, textoSalvedades: '' })
    );
    expect(sinTexto.saldoLiquidacionAFavorEntidadCOP).toBe(0);
    expect(sinTexto.estadoPazYSalvo).toBe(false);
    expect(sinTexto.actaLiquidacionTextoOficial).toContain('SALVEDADES DEL CONTRATISTA');
    expect(sinTexto.actaLiquidacionTextoOficial).toContain('desequilibrio económico');

    const conTexto = ContractSettlementEngine.liquidar(
      baseLiquidacion({
        incluyeSalvedades: true,
        textoSalvedades: 'Reclamación pendiente por mayor permanencia en obra.'
      })
    );
    expect(conTexto.estadoPazYSalvo).toBe(false);
    expect(conTexto.actaLiquidacionTextoOficial).toContain(
      'Reclamación pendiente por mayor permanencia en obra.'
    );
  });

  it('resiste valores en 0 y sanea entradas negativas sin producir saldos negativos', () => {
    const ceros = ContractSettlementEngine.liquidar(
      baseLiquidacion({
        valorInicialCOP: 0,
        adicionesCOP: 0,
        valorTotalEjecutadoActasCOP: 0,
        anticipoDesembolsadoCOP: 0,
        anticipoAmortizadoCOP: 0,
        retencionesPracticadasCOP: 0,
        mayoresCantidadesReconocidasCOP: 0,
        multasDescontadasCOP: 0
      })
    );
    expect(ceros.valorTotalConvenidoCOP).toBe(0);
    expect(ceros.valorTotalEjecutadoCOP).toBe(0);
    expect(ceros.saldoLiberarPresupuestoCOP).toBe(0);
    expect(ceros.saldoLiquidacionAFavorContratistaCOP).toBe(0);
    expect(ceros.saldoLiquidacionAFavorEntidadCOP).toBe(0);
    expect(ceros.estadoPazYSalvo).toBe(true);

    const negativos = ContractSettlementEngine.liquidar(
      baseLiquidacion({
        valorInicialCOP: -50_000_000,
        adicionesCOP: -10_000_000,
        valorTotalEjecutadoActasCOP: -20_000_000,
        anticipoDesembolsadoCOP: -5_000_000,
        anticipoAmortizadoCOP: -1_000_000,
        retencionesPracticadasCOP: -3_000_000,
        mayoresCantidadesReconocidasCOP: -2_000_000,
        multasDescontadasCOP: -4_000_000
      })
    );
    expect(negativos.valorTotalConvenidoCOP).toBe(0);
    expect(negativos.valorTotalEjecutadoCOP).toBe(0);
    expect(negativos.saldoLiquidacionAFavorContratistaCOP).toBe(0);
    expect(negativos.saldoLiquidacionAFavorEntidadCOP).toBe(0);
  });
});

describe('ActaLiquidacionEngine', () => {
  it('genera un buffer .docx válido en modalidad bilateral y unilateral', async () => {
    const docBilateral = construirActaLiquidacion(baseActa());
    const bufBilateral = await Packer.toBuffer(docBilateral);
    expect(bufBilateral.byteLength).toBeGreaterThan(0);
    expect(bufBilateral.subarray(0, 2).toString()).toBe('PK');

    const docUnilateral = construirActaLiquidacion(
      baseActa({ tipoLiquidacion: 'UNILATERAL_POR_RESOLUCION' })
    );
    const bufUnilateral = await Packer.toBuffer(docUnilateral);
    expect(bufUnilateral.byteLength).toBeGreaterThan(0);
    expect(bufUnilateral.subarray(0, 2).toString()).toBe('PK');
  });

  it('maneja valorContrato en 0, negativo o NaN y limpia caracteres de control XML', async () => {
    for (const valor of [0, -100_000, Number.NaN]) {
      const doc = construirActaLiquidacion(
        baseActa({
          valorContrato: valor,
          numeroContrato: '',
          supervisor: '',
          constanciaRecibo: '',
          salvedades: 'Salvedad\u0000con\u0007control\u001FXML'
        })
      );
      const serialized = JSON.stringify(doc);
      expect(serialized).not.toContain('NaN');
      expect(serialized).not.toContain('-100');
      expect(serialized).not.toMatch(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/);
      const buf = await Packer.toBuffer(doc);
      expect(buf.byteLength).toBeGreaterThan(0);
    }
  });
});
