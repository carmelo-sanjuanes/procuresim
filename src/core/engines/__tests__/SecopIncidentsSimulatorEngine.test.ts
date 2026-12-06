import { describe, it, expect } from 'vitest';
import {
  SecopIncidentsSimulatorEngine,
  type TipoIncidenteSecop
} from '../SecopIncidentsSimulatorEngine';

describe('SecopIncidentsSimulatorEngine', () => {
  it('listarIncidentes() retorna exactamente los 9 incidentes normativos', () => {
    const incidentes = SecopIncidentsSimulatorEngine.listarIncidentes();
    expect(incidentes).toHaveLength(9);

    const ids = new Set(incidentes.map((inc) => inc.id));
    expect(ids.size).toBe(9);
  });

  it('cada incidente tiene posturaTrampa, posturaCorrecta, normativaYJurisprudencia, peligroJuridico no vacíos y nivelRiesgo válido', () => {
    const nivelesValidos = new Set(['BAJO', 'MEDIO', 'ALTO', 'CRITICO']);
    const incidentes = SecopIncidentsSimulatorEngine.listarIncidentes();

    for (const inc of incidentes) {
      expect(inc.tituloHumano.trim().length).toBeGreaterThan(0);
      expect(inc.posturaTrampa.trim().length).toBeGreaterThan(0);
      expect(inc.posturaCorrecta.trim().length).toBeGreaterThan(0);
      expect(inc.normativaYJurisprudencia.trim().length).toBeGreaterThan(0);
      expect(inc.peligroJuridico.trim().length).toBeGreaterThan(0);
      expect(nivelesValidos.has(inc.nivelRiesgo)).toBe(true);
    }
  });

  it('POLIZA_EXTEMPORANEA_LEY_1882 cita expresamente el Artículo 5 de la Ley 1882 de 2018', () => {
    const inc = SecopIncidentsSimulatorEngine.obtenerIncidente('POLIZA_EXTEMPORANEA_LEY_1882');
    expect(inc.id).toBe('POLIZA_EXTEMPORANEA_LEY_1882');
    expect(inc.normativaYJurisprudencia).toMatch(/Art[íi]culo\s+5\s+Ley\s+1882\s+de\s+2018/i);
    expect(inc.peligroJuridico).toMatch(/Art\.?\s*5\s+de\s+la\s+Ley\s+1882\s+de\s+2018/i);
  });

  it('obtenerIncidente() retorna el incidente solicitado y hace fallback a FLUJO_LIMPIO_ORDINARIO ante un ID inexistente', () => {
    const empate = SecopIncidentsSimulatorEngine.obtenerIncidente('EMPATE_CASCADA_LEY_2069');
    expect(empate.id).toBe('EMPATE_CASCADA_LEY_2069');

    const fallback = SecopIncidentsSimulatorEngine.obtenerIncidente('ID_INEXISTENTE' as TipoIncidenteSecop);
    expect(fallback.id).toBe('FLUJO_LIMPIO_ORDINARIO');
  });
});
