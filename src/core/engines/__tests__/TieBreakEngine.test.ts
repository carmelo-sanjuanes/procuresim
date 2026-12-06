import { describe, it, expect } from 'vitest';
import { TieBreakEngine, type OferenteEmpatado } from '../TieBreakEngine';

const crearOferente = (overrides: Partial<OferenteEmpatado> = {}): OferenteEmpatado => ({
  id: 'of-1',
  nombre: 'Proponente Base S.A.S.',
  nit: '900111222-1',
  puntajeTotal: 95,
  esMipymeNacional: false,
  esSociedadBIC: false,
  domicilioEnMunicipioEjecucion: false,
  vinculaMujeresVictimasViolencia: false,
  mujeresLiderazgoOAccionistasPct: 0,
  empleadosConDiscapacidadPct: 0,
  empleaPoblacionReincorporada: false,
  primerVezContratandoEstado: false,
  antiguedadRUPMeses: 24,
  ...overrides
});

describe('TieBreakEngine — Cascada Ley 2069 de 2020 y Decreto 1860 de 2021', () => {
  it('lanza error si hay menos de dos proponentes empatados', () => {
    expect(() => TieBreakEngine.resolverEmpate([crearOferente()])).toThrow(
      'Se requieren al menos dos proponentes empatados para aplicar el desempate.'
    );
  });

  it('resuelve en el Criterio 1 (Mipyme Nacional) cuando solo un proponente la acredita', () => {
    const a = crearOferente({ id: 'a', nombre: 'Grande S.A.', esMipymeNacional: false, esSociedadBIC: true });
    const b = crearOferente({ id: 'b', nombre: 'Mipyme Alfa S.A.S.', nit: '901222333-4', esMipymeNacional: true });

    const res = TieBreakEngine.resolverEmpate([a, b]);
    expect(res.ganadorDefinitivo.id).toBe('b');
    expect(res.criterioResolutivo.orden).toBe(1);
    expect(res.criterioResolutivo.aplicaDesempate).toBe(true);
    expect(res.trazabilidadCascada).toHaveLength(1);
    expect(res.dictamenJuridico).toContain('Mipyme Alfa S.A.S.');
    expect(res.dictamenJuridico).toContain('901222333-4');
  });

  it('filtra Mipymes y resuelve en Criterio 2 (Domicilio en Territorio de Ejecución)', () => {
    const a = crearOferente({ id: 'a', nombre: 'Mipyme Foránea', esMipymeNacional: true, domicilioEnMunicipioEjecucion: false });
    const b = crearOferente({ id: 'b', nombre: 'Mipyme Local', esMipymeNacional: true, domicilioEnMunicipioEjecucion: true });
    const c = crearOferente({ id: 'c', nombre: 'No Mipyme Local', esMipymeNacional: false, domicilioEnMunicipioEjecucion: true });

    const res = TieBreakEngine.resolverEmpate([a, b, c]);
    // 'c' queda descartado en criterio 1 por no ser Mipyme; entre 'a' y 'b' gana 'b' por domicilio
    expect(res.ganadorDefinitivo.id).toBe('b');
    expect(res.criterioResolutivo.orden).toBe(2);
    expect(res.trazabilidadCascada).toHaveLength(2);
    expect(res.trazabilidadCascada[0].aplicaDesempate).toBe(true);
    expect(res.trazabilidadCascada[1].aplicaDesempate).toBe(true);
  });

  it('aplica Criterio 3 (Sociedades BIC) cuando está activo y permite desactivarlo por configuración', () => {
    const a = crearOferente({ id: 'a', nombre: 'Normal S.A.S.', esSociedadBIC: false, mujeresLiderazgoOAccionistasPct: 60 });
    const b = crearOferente({ id: 'b', nombre: 'Eco BIC S.A.S.', esSociedadBIC: true, mujeresLiderazgoOAccionistasPct: 20 });

    const resConBic = TieBreakEngine.resolverEmpate([a, b]);
    expect(resConBic.ganadorDefinitivo.id).toBe('b');
    expect(resConBic.criterioResolutivo.nombreCriterio).toContain('Sociedades BIC');

    const resSinBic = TieBreakEngine.resolverEmpate([a, b], { preferenciaSociedadesBicActiva: false });
    expect(resSinBic.ganadorDefinitivo.id).toBe('a');
    expect(resSinBic.criterioResolutivo.nombreCriterio).toContain('Mujeres');
    expect(resSinBic.trazabilidadCascada.some((c) => c.nombreCriterio.includes('BIC'))).toBe(false);
  });

  it('resuelve por enfoque de género (víctimas de violencia o >= 50% liderazgo femenino)', () => {
    const a = crearOferente({ id: 'a', nombre: 'Empresa A', mujeresLiderazgoOAccionistasPct: 49 });
    const b = crearOferente({ id: 'b', nombre: 'Empresa B', mujeresLiderazgoOAccionistasPct: 50 });

    const res = TieBreakEngine.resolverEmpate([a, b]);
    expect(res.ganadorDefinitivo.id).toBe('b');
    expect(res.criterioResolutivo.nombreCriterio).toContain('Mujeres');
  });

  it('resuelve por cuota de discapacidad (>= 10%, Decreto 392 de 2018)', () => {
    const a = crearOferente({ id: 'a', nombre: 'Empresa A', empleadosConDiscapacidadPct: 9 });
    const b = crearOferente({ id: 'b', nombre: 'Empresa B', empleadosConDiscapacidadPct: 10 });

    const res = TieBreakEngine.resolverEmpate([a, b]);
    expect(res.ganadorDefinitivo.id).toBe('b');
    expect(res.criterioResolutivo.nombreCriterio).toContain('Discapacidad');
  });

  it('recurre al sorteo público por balotas cuando persiste el empate en todos los criterios legales', () => {
    const a = crearOferente({ id: 'a', nombre: 'Empate 1', numeroAleatorioBalota: 14 });
    const b = crearOferente({ id: 'b', nombre: 'Empate 2', numeroAleatorioBalota: 87 });

    const res = TieBreakEngine.resolverEmpate([a, b]);
    expect(res.ganadorDefinitivo.id).toBe('b');
    expect(res.criterioResolutivo.nombreCriterio).toContain('Sorteo Público');
    expect(res.trazabilidadCascada).toHaveLength(6);
  });
});
