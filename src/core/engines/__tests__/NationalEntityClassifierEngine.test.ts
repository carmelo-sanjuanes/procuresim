import { describe, it, expect } from 'vitest';
import { NationalEntityClassifierEngine } from '../NationalEntityClassifierEngine';

describe('NationalEntityClassifierEngine', () => {
  it('clasifica municipios, alcaldías, distritos y gobernaciones bajo LEY_80', () => {
    const alc = NationalEntityClassifierEngine.clasificarEntidad('Alcaldía Municipal de Chía');
    expect(alc.regimenLegalSugerido).toBe('LEY_80');
    expect(alc.tipoEntidad).toContain('Municipal');

    const mun = NationalEntityClassifierEngine.clasificarEntidad('Municipio de Rionegro, Antioquia');
    expect(mun.regimenLegalSugerido).toBe('LEY_80');
    expect(mun.departamento).toBe('Antioquia');

    const gob = NationalEntityClassifierEngine.clasificarEntidad('Gobernación de Cundinamarca');
    expect(gob.regimenLegalSugerido).toBe('LEY_80');
    expect(gob.tipoEntidad).toContain('Departamental');
    expect(gob.departamento).toBe('Cundinamarca');
  });

  it('clasifica E.S.E. y hospitales públicos bajo MANUAL_PROPIO', () => {
    const ese1 = NationalEntityClassifierEngine.clasificarEntidad('E.S.E. Hospital San Rafael de Tunja');
    expect(ese1.regimenLegalSugerido).toBe('MANUAL_PROPIO');
    expect(ese1.tipoEntidad).toContain('E.S.E.');

    const ese2 = NationalEntityClassifierEngine.clasificarEntidad('Hospital Universitario del Valle');
    expect(ese2.regimenLegalSugerido).toBe('MANUAL_PROPIO');
    expect(ese2.tipoEntidad).toContain('E.S.E.');
  });

  it('clasifica E.S.P. y empresas de servicios públicos bajo MANUAL_PROPIO', () => {
    const esp1 = NationalEntityClassifierEngine.clasificarEntidad('Empresa de Acueducto y Alcantarillado de Bogotá E.S.P.');
    expect(esp1.regimenLegalSugerido).toBe('MANUAL_PROPIO');
    expect(esp1.tipoEntidad).toContain('E.S.P.');

    const esp2 = NationalEntityClassifierEngine.clasificarEntidad('Empresas Públicas de Medellín EPM');
    expect(esp2.regimenLegalSugerido).toBe('MANUAL_PROPIO');
    expect(esp2.tipoEntidad).toContain('E.S.P.');
  });

  it('clasifica Corporaciones Autónomas Regionales (CAR) bajo LEY_80', () => {
    const car1 = NationalEntityClassifierEngine.clasificarEntidad('Corporación Autónoma Regional de Cundinamarca - CAR');
    expect(car1.regimenLegalSugerido).toBe('LEY_80');
    expect(car1.tipoEntidad).toContain('CAR');

    const car2 = NationalEntityClassifierEngine.clasificarEntidad('CVC - Corporación Autónoma Regional del Valle del Cauca');
    expect(car2.regimenLegalSugerido).toBe('LEY_80');
    expect(car2.tipoEntidad).toContain('CAR');
  });

  it('clasifica Ecopetrol y Cenit como MANUAL_PROPIO (sociedad de economía mixta)', () => {
    const ecopetrol = NationalEntityClassifierEngine.clasificarEntidad('Ecopetrol S.A.');
    expect(ecopetrol.regimenLegalSugerido).toBe('MANUAL_PROPIO');
    expect(ecopetrol.tipoEntidad).toContain('economía mixta');

    const cenit = NationalEntityClassifierEngine.clasificarEntidad('Cenit Transporte y Logística de Hidrocarburos');
    expect(cenit.regimenLegalSugerido).toBe('MANUAL_PROPIO');
    expect(cenit.tipoEntidad).toContain('economía mixta');
  });

  it('evita falsos positivos por subcadenas (Espinal, Mesetas, Carmen)', () => {
    const espinal = NationalEntityClassifierEngine.clasificarEntidad('Alcaldía Municipal de El Espinal');
    expect(espinal.regimenLegalSugerido).toBe('LEY_80');
    expect(espinal.tipoEntidad).toContain('Municipal');

    const mesetas = NationalEntityClassifierEngine.clasificarEntidad('Municipio de Mesetas');
    expect(mesetas.regimenLegalSugerido).toBe('LEY_80');
    expect(mesetas.tipoEntidad).toContain('Municipal');

    const carmen = NationalEntityClassifierEngine.clasificarEntidad('Alcaldía de El Carmen de Bolívar');
    expect(carmen.regimenLegalSugerido).toBe('LEY_80');
    expect(carmen.tipoEntidad).toContain('Municipal');

    // Incluso sin prefijo de Alcaldía/Municipio, las subcadenas no deben activar esp/ese/car
    const sinPrefijoEspinal = NationalEntityClassifierEngine.clasificarEntidad('El Espinal');
    expect(sinPrefijoEspinal.tipoEntidad).not.toContain('E.S.P.');
    const sinPrefijoCarmen = NationalEntityClassifierEngine.clasificarEntidad('El Carmen');
    expect(sinPrefijoCarmen.tipoEntidad).not.toContain('CAR');
  });
});
