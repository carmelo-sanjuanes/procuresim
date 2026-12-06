import { describe, it, expect } from 'vitest';
import {
  festivosColombia,
  esFechaValida,
  esDiaHabil,
  sumarDiasHabiles,
  restarDiasHabiles,
  diasHabilesEntre,
  TerminosProcesalesEngine
} from '../TerminosProcesalesEngine';

describe('TerminosProcesalesEngine — festivosColombia y esFechaValida', () => {
  it('calcula los 18 festivos de Colombia 2026 (fijos, Ley Emiliani y Semana Santa)', () => {
    const festivos = festivosColombia(2026);
    expect(festivos.size).toBe(18);

    // Fijos
    expect(festivos.has('2026-01-01')).toBe(true);
    expect(festivos.has('2026-05-01')).toBe(true);
    expect(festivos.has('2026-07-20')).toBe(true);
    expect(festivos.has('2026-08-07')).toBe(true);
    expect(festivos.has('2026-12-08')).toBe(true);
    expect(festivos.has('2026-12-25')).toBe(true);

    // Ley Emiliani (trasladados al lunes en 2026)
    expect(festivos.has('2026-01-12')).toBe(true); // Reyes Magos (6 ene -> lun 12 ene)
    expect(festivos.has('2026-03-23')).toBe(true); // San José (19 mar -> lun 23 mar)
    expect(festivos.has('2026-08-17')).toBe(true); // Asunción (15 ago -> lun 17 ago)
    expect(festivos.has('2026-11-02')).toBe(true); // Todos los Santos (1 nov -> lun 2 nov)
    expect(festivos.has('2026-11-16')).toBe(true); // Independencia de Cartagena (11 nov -> lun 16 nov)

    // Dependientes de Pascua 2026 (5 de abril)
    expect(festivos.has('2026-04-02')).toBe(true); // Jueves Santo
    expect(festivos.has('2026-04-03')).toBe(true); // Viernes Santo
    expect(festivos.has('2026-05-18')).toBe(true); // Ascensión
    expect(festivos.has('2026-06-08')).toBe(true); // Corpus Christi
    expect(festivos.has('2026-06-15')).toBe(true); // Sagrado Corazón
  });

  it('valida bisiestos, límites 1990-2100 y formatos en esFechaValida()', () => {
    expect(esFechaValida('2024-02-29')).toBe(true);
    expect(esFechaValida('2000-02-29')).toBe(true);
    expect(esFechaValida('2026-02-29')).toBe(false);
    expect(esFechaValida('1900-02-29')).toBe(false);

    expect(esFechaValida('1990-01-01')).toBe(true);
    expect(esFechaValida('2100-12-31')).toBe(true);
    expect(esFechaValida('1989-12-31')).toBe(false);
    expect(esFechaValida('2101-01-01')).toBe(false);

    expect(esFechaValida('2026-04-31')).toBe(false);
    expect(esFechaValida('2026-13-01')).toBe(false);
    expect(esFechaValida('01-01-2026')).toBe(false);
    expect(esFechaValida(undefined)).toBe(false);
    expect(esFechaValida(null)).toBe(false);
  });
});

describe('TerminosProcesalesEngine — días hábiles y guardas', () => {
  it('salta fines de semana, festivos Ley Emiliani y Semana Santa al sumar y restar', () => {
    // Viernes 2026-01-02 + 1 día hábil = lunes 2026-01-05
    expect(sumarDiasHabiles('2026-01-02', 1)).toBe('2026-01-05');

    // Viernes 2026-01-09 + 1 día hábil = martes 2026-01-13 (lunes 12 es Reyes Magos)
    expect(esDiaHabil('2026-01-12')).toBe(false);
    expect(sumarDiasHabiles('2026-01-09', 1)).toBe('2026-01-13');
    expect(restarDiasHabiles('2026-01-13', 1)).toBe('2026-01-09');

    // Miércoles Santo 2026-04-01 + 1 día hábil = lunes 2026-04-06
    expect(sumarDiasHabiles('2026-04-01', 1)).toBe('2026-04-06');
  });

  it('diasHabilesEntre calcula diferencia positiva, negativa y cero', () => {
    expect(diasHabilesEntre('2026-01-09', '2026-01-13')).toBe(1);
    expect(diasHabilesEntre('2026-01-13', '2026-01-09')).toBe(-1);
    expect(diasHabilesEntre('2026-01-09', '2026-01-09')).toBe(0);
  });

  it('aplica guardas ante fechas inválidas, no finitas o n > 10000', () => {
    expect(sumarDiasHabiles('fecha-mala', 5)).toBe('');
    expect(sumarDiasHabiles('2026-01-02', Infinity)).toBe('');
    expect(sumarDiasHabiles('2026-01-02', NaN)).toBe('');
    expect(sumarDiasHabiles('2026-01-02', 10001)).toBe('');

    expect(restarDiasHabiles('1980-01-01', 3)).toBe('');
    expect(restarDiasHabiles('2026-01-02', Infinity)).toBe('');
    expect(restarDiasHabiles('2026-01-02', 10001)).toBe('');

    expect(diasHabilesEntre('invalida', '2026-01-10')).toBe(0);
    expect(diasHabilesEntre('2026-01-10', '2026-02-30')).toBe(0);
  });
});

describe('TerminosProcesalesEngine.calcularAlarmas', () => {
  it('retorna SIN_FECHA cuando no hay fechas válidas', () => {
    const alarmas = TerminosProcesalesEngine.calcularAlarmas({});
    expect(alarmas).toHaveLength(4);
    expect(alarmas.every((a) => a.estado === 'SIN_FECHA' && a.fechaLimite === null)).toBe(true);
  });

  it('clasifica correctamente EN_TERMINO, URGENTE y VENCIDO según la fecha actual', () => {
    // publicacionPrepliego: 2026-01-05 (+10 días hábiles, saltando lun 12 ene -> 2026-01-20)
    // cierre: 2026-01-15 (-3 días hábiles, saltando lun 12 ene -> 2026-01-09)
    // publicacionInforme: 2026-01-05 (+5 días hábiles, saltando lun 12 ene -> 2026-01-13)
    // adjudicacion: 2026-01-02 (+5 días hábiles -> 2026-01-09)
    const ahora = new Date(2026, 0, 12, 10, 0, 0); // 12 de enero de 2026 10:00 AM
    const alarmas = TerminosProcesalesEngine.calcularAlarmas(
      {
        publicacionPrepliego: '2026-01-05',
        cierre: '2026-01-15',
        publicacionInforme: '2026-01-05',
        adjudicacion: '2026-01-02'
      },
      ahora
    );

    const porId = Object.fromEntries(alarmas.map((a) => [a.id, a]));
    expect(porId.OBSERVACIONES_PREPLIEGO.fechaLimite).toBe('2026-01-20');
    expect(porId.OBSERVACIONES_PREPLIEGO.estado).toBe('EN_TERMINO');

    expect(porId.TRASLADO_EVALUACION.fechaLimite).toBe('2026-01-13');
    expect(porId.TRASLADO_EVALUACION.estado).toBe('URGENTE'); // 1 día hábil restante

    expect(porId.ADENDAS.fechaLimite).toBe('2026-01-09');
    expect(porId.ADENDAS.estado).toBe('VENCIDO');

    expect(porId.SUSCRIPCION_CONTRATO.fechaLimite).toBe('2026-01-09');
    expect(porId.SUSCRIPCION_CONTRATO.estado).toBe('VENCIDO');
  });
});
