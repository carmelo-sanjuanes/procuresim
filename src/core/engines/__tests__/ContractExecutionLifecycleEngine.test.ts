import { describe, it, expect } from 'vitest';
import { ContractExecutionLifecycleEngine } from '../ContractExecutionLifecycleEngine';
import { SMMLV_2026, smmlvDelAnio } from '../../domain/constants';

describe('ContractExecutionLifecycleEngine', () => {
  describe('determinarRegimenSupervision', () => {
    it('exige interventoría externa para contratos de obra o licitación', () => {
      const obra = ContractExecutionLifecycleEngine.determinarRegimenSupervision(
        'Mínima cuantía',
        true
      );
      expect(obra.tipoObligatorio).toBe('INTERVENTORIA_EXTERNA');
      expect(obra.fundamentoLegal).toContain('83');

      const licitacion = ContractExecutionLifecycleEngine.determinarRegimenSupervision(
        'Licitacion Pública',
        false
      );
      expect(licitacion.tipoObligatorio).toBe('INTERVENTORIA_EXTERNA');
    });

    it('permite supervisión interna para otros objetos y modalidades', () => {
      const serv = ContractExecutionLifecycleEngine.determinarRegimenSupervision(
        'Selección abreviada de menor cuantía',
        false
      );
      expect(serv.tipoObligatorio).toBe('SUPERVISION_INTERNA');
    });
  });

  describe('validarAdicionPresupuestal (tope 50% Art. 40 Ley 80)', () => {
    it('acepta adición exactamente en el tope del 50% y rechaza cuando lo supera', () => {
      const valorInicial = 100 * SMMLV_2026;
      const tope = 50 * SMMLV_2026;

      const valida = ContractExecutionLifecycleEngine.validarAdicionPresupuestal(
        valorInicial,
        tope,
        2026
      );
      expect(valida.esValida).toBe(true);
      expect(valida.porcentajeAdicion).toBe(50);
      expect(valida.limiteMaximo50COP).toBe(tope);

      const invalida = ContractExecutionLifecycleEngine.validarAdicionPresupuestal(
        valorInicial,
        tope + 1_000_000,
        2026
      );
      expect(invalida.esValida).toBe(false);
      expect(invalida.porcentajeAdicion).toBeGreaterThan(50);
    });

    it('convierte el valor inicial con el SMMLV histórico del año de suscripción', () => {
      const smmlv2020 = smmlvDelAnio(2020);
      const valorInicial2020 = 100 * smmlv2020; // 100 SMMLV de 2020
      const adicionEn2026 = 50 * SMMLV_2026; // 50 SMMLV de 2026 = exactamente 50%

      const res = ContractExecutionLifecycleEngine.validarAdicionPresupuestal(
        valorInicial2020,
        adicionEn2026,
        2020
      );
      expect(res.esValida).toBe(true);
      expect(res.porcentajeAdicion).toBe(50);
      expect(res.limiteMaximo50COP).toBe(50 * SMMLV_2026);
    });

    it('evita división por cero si valorInicialCOP es 0 o negativo', () => {
      const cero = ContractExecutionLifecycleEngine.validarAdicionPresupuestal(0, 10_000_000);
      expect(cero.esValida).toBe(false);
      expect(cero.porcentajeAdicion).toBe(0);
      expect(Number.isFinite(cero.porcentajeAdicion)).toBe(true);
      expect(cero.limiteMaximo50COP).toBe(0);

      const negativo = ContractExecutionLifecycleEngine.validarAdicionPresupuestal(
        -50_000_000,
        10_000_000
      );
      expect(negativo.esValida).toBe(false);
      expect(negativo.porcentajeAdicion).toBe(0);
    });

    it('protege contra valorAdicionPropuestaCOP negativo', () => {
      const res = ContractExecutionLifecycleEngine.validarAdicionPresupuestal(
        100_000_000,
        -20_000_000
      );
      expect(res.porcentajeAdicion).toBe(0);
    });
  });

  describe('calcularGarantiaUnica', () => {
    it('calcula amparos con y sin anticipo y bloquea negativos', () => {
      const sinAnticipo = ContractExecutionLifecycleEngine.calcularGarantiaUnica(100_000_000);
      expect(sinAnticipo.cumplimiento.valorCOP).toBe(10_000_000);
      expect(sinAnticipo.salariosYPrestaciones.valorCOP).toBe(5_000_000);
      expect(sinAnticipo.calidadEstabilidad.valorCOP).toBe(20_000_000);
      expect(sinAnticipo.buenManejoAnticipo).toBeNull();
      expect(sinAnticipo.responsabilidadCivilExtracontractual.valorAproximadoCOP).toBe(
        200 * SMMLV_2026
      );

      const conAnticipo = ContractExecutionLifecycleEngine.calcularGarantiaUnica(
        100_000_000,
        true,
        30
      );
      expect(conAnticipo.buenManejoAnticipo).not.toBeNull();
      expect(conAnticipo.buenManejoAnticipo?.valorCOP).toBe(30_000_000);

      const negativo = ContractExecutionLifecycleEngine.calcularGarantiaUnica(-50_000_000, true, -20);
      expect(negativo.cumplimiento.valorCOP).toBe(0);
      expect(negativo.buenManejoAnticipo?.valorCOP).toBe(0);
    });
  });

  describe('calcularMultaPorRetraso y ejecutarSimulacionSancionatoria', () => {
    it('aplica tope cuando la multa bruta lo supera y no lo aplica cuando es menor', () => {
      const conTope = ContractExecutionLifecycleEngine.calcularMultaPorRetraso(
        100_000_000,
        100,
        30, // 30 días de retraso
        1, // 1% diario => 30% bruto
        10 // tope 10%
      );
      expect(conTope.diasRetraso).toBe(30);
      expect(conTope.multaBrutaCOP).toBe(30_000_000);
      expect(conTope.topeCOP).toBe(10_000_000);
      expect(conTope.seAplicoTope).toBe(true);
      expect(conTope.multaAplicableCOP).toBe(10_000_000);

      const sinTope = ContractExecutionLifecycleEngine.calcularMultaPorRetraso(
        100_000_000,
        100,
        5, // 5 días
        0.5, // 0.5% diario => 2.5% bruto
        10
      );
      expect(sinTope.seAplicoTope).toBe(false);
      expect(sinTope.multaAplicableCOP).toBe(2_500_000);
    });

    it('sanea entradas negativas en multas y procedimiento sancionatorio', () => {
      const multaNeg = ContractExecutionLifecycleEngine.calcularMultaPorRetraso(
        -100_000_000,
        100,
        10,
        -1,
        -5
      );
      expect(multaNeg.multaBrutaCOP).toBe(0);
      expect(multaNeg.topeCOP).toBe(0);
      expect(multaNeg.multaAplicableCOP).toBe(0);

      const sancNeg = ContractExecutionLifecycleEngine.ejecutarSimulacionSancionatoria(
        'ABANDONO_OBRA_GRAVE',
        -200_000_000
      );
      expect(sancNeg.multaEstimadaCOP).toBe(0);
      expect(sancNeg.decisionAdoptada).toBe('DECLARATORIA_CADUCIDAD');
    });
  });

  describe('calcularTerminosLiquidacion', () => {
    it('calcula 4 meses bilateral, 6 meses unilateral y 30 meses caducidad judicial sin desfase en fin de mes', () => {
      const finMes = ContractExecutionLifecycleEngine.calcularTerminosLiquidacion('2025-10-31');
      expect(finMes.plazoBilateralFin).toBe('2026-02-28');
      expect(finMes.plazoUnilateralFin).toBe('2026-04-30');
      expect(finMes.caducidadJudicialFin).toBe('2028-04-30');
    });

    it('no lanza RangeError ante fecha inválida', () => {
      const inv = ContractExecutionLifecycleEngine.calcularTerminosLiquidacion('no-es-fecha');
      expect(inv.plazoBilateralFin).toBe('');
      expect(inv.plazoUnilateralFin).toBe('');
      expect(inv.caducidadJudicialFin).toBe('');

      const feb30 = ContractExecutionLifecycleEngine.calcularTerminosLiquidacion('2026-02-30');
      expect(feb30.plazoBilateralFin).toBe('');
    });
  });
});
