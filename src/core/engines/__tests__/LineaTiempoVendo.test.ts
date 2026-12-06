import { describe, it, expect } from 'vitest';
import { construirLineaTiempo, generarICS, quintoHabilDeAbril } from '../LineaTiempoVendo';
import type { ActaPago } from '../../domain/vendo';

describe('LineaTiempoVendo — Línea de tiempo, quinto hábil de abril e ICS', () => {
  it('maneja campos vacíos y fechas inválidas sin romper ni emitir hitos', () => {
    const res = construirLineaTiempo(
      {
        t_publicacion: 'fecha-mala',
        t_cierre: '2026-02-30',
        k_inicio: '',
        l_term: '1900-01-01'
      },
      [
        { id: 'a1', fecha: 'invalida', bruto: 1000 } as ActaPago,
        { id: 'a2', fecha: '', bruto: 2000 } as ActaPago
      ],
      new Date(2026, 2, 10)
    );
    expect(res.hitos).toHaveLength(0);
    expect(res.avisos).toHaveLength(0);
  });

  it('genera todos los avisos de coherencia cronológica', () => {
    const res = construirLineaTiempo(
      {
        t_publicacion: '2026-03-01',
        t_prepliego: '2026-03-02',
        t_cierre: '2026-03-03', // antes de terminar observaciones al prepliego (5 días hábiles)
        t_informe: '2026-03-01', // antes del cierre
        t_adjud: '2026-02-20', // antes del informe
        k_inicio: '2026-02-10', // antes de adjudicación
        l_term: '2026-02-01' // antes del inicio
      },
      [],
      new Date(2026, 2, 1)
    );

    expect(res.avisos.some((a) => a.includes('observaciones al pliego'))).toBe(true);
    expect(res.avisos.some((a) => a.includes('informe de evaluación aparece antes del cierre'))).toBe(true);
    expect(res.avisos.some((a) => a.includes('adjudicación aparece antes del informe'))).toBe(true);
    expect(res.avisos.some((a) => a.includes('Acta de Inicio aparece antes de la adjudicación'))).toBe(true);
    expect(res.avisos.some((a) => a.includes('terminación aparece antes del inicio'))).toBe(true);

    const sinCierre = construirLineaTiempo({ t_publicacion: '2026-03-01' }, [], new Date(2026, 2, 1));
    expect(sinCierre.avisos.some((a) => a.includes('Falta la fecha de cierre'))).toBe(true);
  });

  it('valida fc_plazo en bordes 0, 600, 601 y NaN', () => {
    const base = { k_inicio: '2026-01-15' };
    expect(construirLineaTiempo({ ...base, fc_plazo: '0' }, [], new Date(2026, 0, 1)).hitos.some((h) => h.id === 'term')).toBe(false);
    expect(construirLineaTiempo({ ...base, fc_plazo: '600' }, [], new Date(2026, 0, 1)).hitos.some((h) => h.id === 'term')).toBe(true);
    expect(construirLineaTiempo({ ...base, fc_plazo: '601' }, [], new Date(2026, 0, 1)).hitos.some((h) => h.id === 'term')).toBe(false);
    expect(construirLineaTiempo({ ...base, fc_plazo: 'abc' }, [], new Date(2026, 0, 1)).hitos.some((h) => h.id === 'term')).toBe(false);
  });

  it('resiste Date inválido en ahora y clasifica estados PASADO, HOY, PROXIMO y LEJANO', () => {
    const resInvalidNow = construirLineaTiempo(
      { t_publicacion: '2026-03-01' },
      [],
      new Date('invalid')
    );
    expect(resInvalidNow.hitos).toHaveLength(1);
    expect(Number.isNaN(resInvalidNow.hitos[0].diasHabiles)).toBe(false);

    const ahora = new Date(2026, 2, 10); // 2026-03-10
    const resEstados = construirLineaTiempo(
      {
        t_publicacion: '2026-03-02', // PASADO
        t_cierre: '2026-03-10', // HOY (también calcula adendas antes de cierre -> PASADO)
        t_informe: '2026-03-12', // PROXIMO (<= 10 días hábiles)
        t_adjud: '2026-06-15' // LEJANO (> 10 días hábiles)
      },
      [],
      ahora
    );

    const byId = Object.fromEntries(resEstados.hitos.map((h) => [h.id, h]));
    expect(byId.publicacion.estado).toBe('PASADO');
    expect(byId.cierre.estado).toBe('HOY');
    expect(byId.cierre.proximo).toBe(true);
    expect(byId.informe.estado).toBe('PROXIMO');
    expect(byId.adjud.estado).toBe('LEJANO');
  });

  it('calcula quintoHabilDeAbril correctamente en marzo, abril antes/después del 5.º hábil y fecha inválida', () => {
    expect(quintoHabilDeAbril('invalida')).toBe('');
    // En 2026, 2 y 3 de abril son Jueves y Viernes Santo -> 5.º hábil de abril 2026 es 2026-04-09
    const quinto2026 = quintoHabilDeAbril('2026-03-15');
    expect(quinto2026).toBe('2026-04-09');
    expect(quintoHabilDeAbril('2026-04-01')).toBe('2026-04-09');
    expect(quintoHabilDeAbril('2026-04-15')).toBe('2027-04-07');
  });

  it('genera calendario .ics vacío y escapa coma, punto y coma, barra invertida y salto de línea', () => {
    const vacio = generarICS([], 'Proceso');
    expect(vacio).toContain('BEGIN:VCALENDAR');
    expect(vacio).toContain('END:VCALENDAR');
    expect(vacio).not.toContain('BEGIN:VEVENT');

    const { hitos } = construirLineaTiempo({ t_publicacion: '2026-03-10' }, [], new Date(2026, 2, 10));
    hitos[0].nota = 'Nota, con; barra\\ y\nsalto';
    const ics = generarICS(hitos, 'LP; 01, \\Test');
    expect(ics).toContain('BEGIN:VEVENT');
    expect(ics).toContain('SUMMARY:LP\\; 01\\, \\\\Test · Publicación del proceso');
    expect(ics).toContain('DESCRIPTION:Nota\\, con\\; barra\\\\ y\\nsalto');
  });
});
