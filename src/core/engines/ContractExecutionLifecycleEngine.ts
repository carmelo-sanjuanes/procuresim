import { SMMLV_2026, smmlvDelAnio } from '../domain/constants';
// Motor de Ciclo de Vida Contractual, Ejecución, Modificaciones y Liquidación
// Fundamento Legal: Ley 80 de 1993, Ley 1150 de 2007, Ley 1474 de 2011 (Estatuto Anticorrupción),
// Decreto 1082 de 2015, Ley 2195 de 2022 (Transparencia) y CPACA (Ley 1437 de 2011).

export interface RequisitosLegalizacion {
  firmaContratoSecop: boolean;
  registroPresupuestalRP: boolean;
  numeroRP: string;
  polizaAprobada: boolean;
  amparosAprobados: {
    buenManejoAnticipo?: { valor: number; porcentaje: number; cumple: boolean };
    cumplimiento: { valor: number; porcentaje: number; cumple: boolean };
    pagoSalariosPrestaciones: { valor: number; porcentaje: number; cumple: boolean };
    calidadEstabilidad: { valor: number; porcentaje: number; cumple: boolean };
    responsabilidadCivilExtracontractual?: { valor: number; cumple: boolean };
  };
  pazYSalvoSeguridadSocial: boolean;
  designacionSupervision: {
    tipo: 'SUPERVISION_INTERNA' | 'INTERVENTORIA_EXTERNA';
    nombreResponsable: string;
    cargoOContrato: string;
    actaPosesionOContratoFirmado: boolean;
  };
  actaInicioSuscrita: boolean;
  fechaInicio: string;
}

export interface ModificacionContractualSimulada {
  tipo: 'ADICION_PRESUPUESTAL' | 'PRORROGA_TIEMPO' | 'SUSPENSION_TEMPORAL' | 'MODIFICACION_TECNICA';
  valorAdicionCOP?: number;
  diasProrroga?: number;
  motivoJustificacion: string;
  esValidaJuridicamente: boolean;
  advertenciaLegal: string;
  fundamentoArticulo: string;
}

export interface ProcedimientoSancionatorioArt86 {
  tipoFalta: 'RETRASO_CRONOGRAMA' | 'INCUMPLIMIENTO_CALIDAD' | 'ABANDONO_OBRA_GRAVE';
  multaEstimadaCOP: number;
  citacionNotificada: boolean;
  llamamientoAseguradora: boolean;
  descargosPresentados: boolean;
  audienciaCelebrada: boolean;
  decisionAdoptada: 'IMPOSICION_MULTA' | 'DECLARATORIA_CADUCIDAD' | 'CONCILIACION_COMPROMISO' | 'ARCHIVO';
  recursoReposicionResuelto: boolean;
  blindajeDebidoProceso: string;
}

export class ContractExecutionLifecycleEngine {
  /**
   * Calcula los valores y porcentajes legales mínimos de la Garantía Única de Cumplimiento
   * según el Decreto 1082 de 2015 (Subsección 1 y 2, Sección 3)
   */
  public static calcularGarantiaUnica(valorContratoCOP: number, tieneAnticipo: boolean = false, porcentajeAnticipo: number = 0) {
    const valorSeguro = Number.isFinite(valorContratoCOP) ? Math.max(0, valorContratoCOP) : 0;
    const pctAnticipoSeguro = Number.isFinite(porcentajeAnticipo) ? Math.max(0, Math.min(100, porcentajeAnticipo)) : 0;
    const valorAnticipo = tieneAnticipo ? (valorSeguro * pctAnticipoSeguro) / 100 : 0;

    return {
      cumplimiento: {
        porcentaje: 10,
        valorCOP: Math.round(valorSeguro * 0.10),
        vigenciaTexto: 'Plazo contractual y cuatro (4) meses más'
      },
      salariosYPrestaciones: {
        porcentaje: 5,
        valorCOP: Math.round(valorSeguro * 0.05),
        vigenciaTexto: 'Plazo contractual y tres (3) años más'
      },
      calidadEstabilidad: {
        porcentaje: 20,
        valorCOP: Math.round(valorSeguro * 0.20),
        vigenciaTexto: 'Cinco (5) años para estabilidad de obras / Un (1) año para calidad de bienes o servicios'
      },
      buenManejoAnticipo: tieneAnticipo ? {
        porcentaje: 100, // 100% del monto del anticipo
        valorCOP: valorAnticipo,
        vigenciaTexto: 'Hasta la liquidación del contrato o amortización total'
      } : null,
      responsabilidadCivilExtracontractual: {
        porcentajeSmmlv: 200,
        valorAproximadoCOP: 200 * SMMLV_2026, // 200 SMMLV (2026: $350.181.000)
        vigenciaTexto: 'Plazo contractual'
      }
    };
  }

  /**
   * Evalúa la viabilidad jurídica de una adición contractual conforme al Artículo 40 de la Ley 80 de 1993
   * Regla de oro: No puede adicionarse en más del 50% del valor inicial expresado en SMMLV.
   */
  public static validarAdicionPresupuestal(
    valorInicialCOP: number,
    valorAdicionPropuestaCOP: number,
    anioSuscripcion: number = 2026
  ): {
    esValida: boolean;
    porcentajeAdicion: number;
    limiteMaximo50COP: number;
    mensajeLegal: string;
    riesgoResponsabilidad: string;
  } {
    // Art. 40 Ley 80/1993 (parágrafo): el valor adicionado no puede exceder el 50 % del valor
    // inicial del contrato expresado en SMMLV. El valor inicial se convierte con el SMMLV del
    // año de suscripción; la adición se convierte con el SMMLV vigente (2026) al adicionar.
    if (!Number.isFinite(valorInicialCOP) || valorInicialCOP <= 0) {
      return {
        esValida: false,
        porcentajeAdicion: 0,
        limiteMaximo50COP: 0,
        mensajeLegal: '❌ Valor inicial inválido: el contrato debe tener un valor inicial mayor a $0 COP para calcular el tope del 50% (Art. 40 Ley 80 de 1993).',
        riesgoResponsabilidad: 'No es posible validar una adición presupuestal sin un valor inicial válido.'
      };
    }

    const adicionSegura = Number.isFinite(valorAdicionPropuestaCOP) ? Math.max(0, valorAdicionPropuestaCOP) : 0;
    const smmlvFirma = smmlvDelAnio(anioSuscripcion);
    const valorInicialSMMLV = valorInicialCOP / smmlvFirma;
    const adicionSMMLV = adicionSegura / SMMLV_2026;
    const limiteSMMLV = valorInicialSMMLV * 0.5;
    const limite50 = Math.round(limiteSMMLV * SMMLV_2026);
    const porcentaje = (adicionSMMLV / valorInicialSMMLV) * 100;
    const detalleSmmlv = `Valor inicial: ${valorInicialSMMLV.toFixed(1)} SMMLV (SMMLV ${anioSuscripcion}: $${smmlvFirma.toLocaleString('es-CO')}); tope de adición: ${limiteSMMLV.toFixed(1)} SMMLV ≈ $${limite50.toLocaleString('es-CO')} COP con SMMLV 2026.`;

    if (adicionSegura <= limite50) {
      return {
        esValida: true,
        porcentajeAdicion: parseFloat(porcentaje.toFixed(2)),
        limiteMaximo50COP: limite50,
        mensajeLegal: `✓ Adición procedente (${porcentaje.toFixed(2)}%). Respeta el límite del 50% del parágrafo del Artículo 40 de la Ley 80 de 1993. ${detalleSmmlv} Requiere CDP previo y ajuste proporcional de las pólizas.`,
        riesgoResponsabilidad: 'Blindado disciplinaria y penalmente siempre que esté justificada la necesidad técnica sobreviniente.'
      };
    }
    return {
      esValida: false,
      porcentajeAdicion: parseFloat(porcentaje.toFixed(2)),
      limiteMaximo50COP: limite50,
      mensajeLegal: `❌ ADICIÓN ILEGAL (${porcentaje.toFixed(2)}%). Supera el tope del 50% establecido en el parágrafo del Artículo 40 de la Ley 80 de 1993. ${detalleSmmlv}`,
      riesgoResponsabilidad: 'Configura presunto delito de Contrato sin Cumplimiento de Requisitos Legales (Art. 410 C.P.) e investigación disciplinaria por falta gravísima en Procuraduría.'
    };
  }

  /**
   * Determina si el contrato requiere Supervisión interna o Interventoría externa obligatoria
   * según el Artículo 83 y 84 de la Ley 1474 de 2011 (Estatuto Anticorrupción)
   */
  public static determinarRegimenSupervision(modalidad: string, requiereObra: boolean = false, _valorCOP: number = 0): {
    tipoObligatorio: 'SUPERVISION_INTERNA' | 'INTERVENTORIA_EXTERNA';
    fundamentoLegal: string;
    explicacion: string;
  } {
    if (requiereObra || modalidad.toLowerCase().includes('obra') || modalidad.toLowerCase().includes('licitacion')) {
      return {
        tipoObligatorio: 'INTERVENTORIA_EXTERNA',
        fundamentoLegal: 'Artículo 83 y 84 Ley 1474 de 2011',
        explicacion: 'Es legalmente obligatoria la contratación de Interventoría Externa independiente cuando el objeto corresponda a contratos de obra surgidos de licitación pública, o cuando la entidad no cuente con personal calificado de planta para ejercer el control técnico especializado.'
      };
    }

    return {
      tipoObligatorio: 'SUPERVISION_INTERNA',
      fundamentoLegal: 'Artículo 83 Ley 1474 de 2011',
      explicacion: 'La supervisión puede ser ejercida directamente por un servidor público de la entidad estatal (funcionario de planta) con funciones de seguimiento técnico, administrativo, financiero, contable y jurídico.'
    };
  }

  /**
   * Simula el procedimiento administrativo sancionatorio del Artículo 86 de la Ley 1474 de 2011
   */
  public static ejecutarSimulacionSancionatoria(
    tipoFalta: 'RETRASO_CRONOGRAMA' | 'INCUMPLIMIENTO_CALIDAD' | 'ABANDONO_OBRA_GRAVE',
    valorContratoCOP: number
  ): ProcedimientoSancionatorioArt86 {
    const valorSeguro = Number.isFinite(valorContratoCOP) ? Math.max(0, valorContratoCOP) : 0;
    const multaCalculada = tipoFalta === 'RETRASO_CRONOGRAMA'
      ? Math.round(valorSeguro * 0.02) // 2%
      : tipoFalta === 'INCUMPLIMIENTO_CALIDAD'
      ? Math.round(valorSeguro * 0.05) // 5%
      : Math.round(valorSeguro * 0.10); // 10% (Cláusula penal / caducidad)

    const decision: ProcedimientoSancionatorioArt86['decisionAdoptada'] =
      tipoFalta === 'ABANDONO_OBRA_GRAVE' ? 'DECLARATORIA_CADUCIDAD' : 'IMPOSICION_MULTA';

    return {
      tipoFalta,
      multaEstimadaCOP: multaCalculada,
      citacionNotificada: true,
      llamamientoAseguradora: true,
      descargosPresentados: true,
      audienciaCelebrada: true,
      decisionAdoptada: decision,
      recursoReposicionResuelto: true,
      blindajeDebidoProceso:
        'Se respetaron las 5 etapas preclusivas del Art. 86 Ley 1474: 1. Citación detallada con informe del supervisor, 2. Vinculación de la compañía de seguros garante, 3. Oportunidad oral y escrita de descargos, 4. Motivación técnica de la resolución en audiencia pública, y 5. Resolución inmediata del recurso de reposición en estrados.'
    };
  }

  /**
   * Simulador de multa por retraso. La multa efectiva depende de lo pactado en el contrato
   * (Art. 17 Ley 1150/2007: multas como apremio al cumplimiento, proporcionales y sin
   * exceder lo pactado). Los porcentajes de entrada son supuestos del usuario.
   */
  public static calcularMultaPorRetraso(
    valorContratoCOP: number,
    plazoDias: number,
    retrasoPct: number,
    tasaDiariaPct: number,
    topePct: number
  ): { diasRetraso: number; multaBrutaCOP: number; topeCOP: number; multaAplicableCOP: number; seAplicoTope: boolean } {
    const pos = (n: number) => (Number.isFinite(n) ? Math.max(0, n) : 0);
    const valorSeguro = pos(valorContratoCOP);
    const plazoSeguro = pos(plazoDias);
    const retrasoSeguro = pos(retrasoPct);
    const tasaSegura = pos(tasaDiariaPct);
    const topeSeguro = pos(topePct);

    const diasRetraso = Math.round(plazoSeguro * (retrasoSeguro / 100));
    const multaBrutaCOP = Math.round(valorSeguro * (tasaSegura / 100) * diasRetraso);
    const topeCOP = Math.round(valorSeguro * (topeSeguro / 100));
    const seAplicoTope = multaBrutaCOP > topeCOP;
    return { diasRetraso, multaBrutaCOP, topeCOP, multaAplicableCOP: seAplicoTope ? topeCOP : multaBrutaCOP, seAplicoTope };
  }

  /**
   * Calcula los términos legales preclusivos para la liquidación del contrato
   * según el Artículo 11 de la Ley 1150 de 2007 y jurisprudencia del Consejo de Estado
   */
  public static calcularTerminosLiquidacion(fechaTerminacion: string) {
    const reglas = [
      '1. Término Bilateral: El pactado en el contrato o en su defecto cuatro (4) meses siguientes al vencimiento del plazo.',
      '2. Término Unilateral: Dentro de los dos (2) meses siguientes al vencimiento del término bilateral si el contratista no se presenta o no hay acuerdo.',
      '3. Término Judicial / Caducidad: Dos (2) años contados a partir del vencimiento del término para liquidar unilateralmente (Art. 164 CPACA).'
    ];

    let year = NaN;
    let month = NaN;
    let day = NaN;
    const match = /^(\d{4})-(\d{2})-(\d{2})/.exec((fechaTerminacion || '').trim());
    if (match) {
      const y = Number(match[1]);
      const m = Number(match[2]);
      const d = Number(match[3]);
      const probe = new Date(Date.UTC(y, m - 1, d));
      if (probe.getUTCFullYear() === y && probe.getUTCMonth() === m - 1 && probe.getUTCDate() === d) {
        year = y;
        month = m;
        day = d;
      }
    } else if (fechaTerminacion) {
      const parsed = new Date(fechaTerminacion);
      if (!Number.isNaN(parsed.getTime())) {
        year = parsed.getUTCFullYear();
        month = parsed.getUTCMonth() + 1;
        day = parsed.getUTCDate();
      }
    }

    if (!Number.isFinite(year)) {
      return {
        plazoBilateralFin: '',
        plazoUnilateralFin: '',
        caducidadJudicialFin: '',
        reglas
      };
    }

    const sumarMeses = (meses: number): string => {
      const totalMeses = year * 12 + (month - 1) + meses;
      const targetYear = Math.floor(totalMeses / 12);
      const targetMonth0 = totalMeses % 12;
      const maxDia = new Date(Date.UTC(targetYear, targetMonth0 + 1, 0)).getUTCDate();
      const targetDay = Math.min(day, maxDia);
      return `${String(targetYear).padStart(4, '0')}-${String(targetMonth0 + 1).padStart(2, '0')}-${String(targetDay).padStart(2, '0')}`;
    };

    return {
      plazoBilateralFin: sumarMeses(4), // 4 meses legales supletorios
      plazoUnilateralFin: sumarMeses(6), // 2 meses adicionales
      caducidadJudicialFin: sumarMeses(30), // 2 años (24 meses) desde el fin del término unilateral (6 + 24 = 30 meses)
      reglas
    };
  }
}
