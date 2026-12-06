import { describe, it, expect } from 'vitest';
import {
  codigosDe,
  construirConsulta,
  normalizarRegistro,
  puntuar,
  etiquetaPuntaje
} from '../OportunidadesEngine';
import { PERFIL_NUEVO, type Oportunidad, type PerfilBusqueda } from '../../domain/oportunidades';

const crearPerfil = (overrides: Partial<PerfilBusqueda> = {}): PerfilBusqueda => ({
  ...PERFIL_NUEVO('p-1'),
  codigos: '721410',
  palabras: 'pavimentación, vía',
  excluir: 'interventoría',
  departamentos: ['Antioquia'],
  presupuestoMin: '100000000',
  presupuestoMax: '500000000',
  modalidades: ['LP'],
  dias: 30,
  ...overrides
});

const crearOportunidad = (overrides: Partial<Oportunidad> = {}): Oportunidad => ({
  id: 'proc-1',
  plataforma: 'SECOP II',
  entidad: 'Gobernación de Antioquia',
  objeto: 'Pavimentación de vía rural en el municipio',
  referencia: 'REF-001',
  codigo: 'V1.72141001',
  valor: 300_000_000,
  modalidad: 'Licitación pública',
  departamento: 'Antioquia',
  publicada: '2026-04-01',
  fase: 'Presentación de ofertas',
  enlace: 'https://community.secop.gov.co/Public/Tendering/OpportunityDetail/Index?noticeUID=CO1.NTC.1',
  origen: 'SECOP2_ABIERTO',
  ...overrides
});

describe('OportunidadesEngine', () => {
  it('calcula puntaje de afinidad 0-100 con coincidencia total (100) y sin coincidencia (bajo)', () => {
    const perfil = crearPerfil({ vistas: ['proc-ya-vista'] });
    const perfecta = crearOportunidad({ id: 'proc-nueva', publicada: '2026-04-05' });

    const resPerfecta = puntuar(perfecta, perfil, { capacidadCOP: 400_000_000 }, '2026-04-06');
    expect(resPerfecta.puntaje).toBe(100);
    expect(resPerfecta.nueva).toBe(true);
    expect(etiquetaPuntaje(resPerfecta.puntaje)).toBe('Alta');
    expect(resPerfecta.razones.some((r) => r.includes('UNSPSC'))).toBe(true);
    expect(resPerfecta.razones.some((r) => r.includes('Antioquia'))).toBe(true);

    const lejana = crearOportunidad({
      id: 'proc-ya-vista',
      codigo: 'V1.99999999',
      objeto: 'Suministro de papelería de oficina',
      departamento: 'Meta',
      valor: 900_000_000,
      publicada: '2026-01-01'
    });
    const resLejana = puntuar(lejana, perfil, {}, '2026-04-06');
    expect(resLejana.puntaje).toBeGreaterThanOrEqual(0);
    expect(resLejana.puntaje).toBeLessThan(45);
    expect(resLejana.nueva).toBe(false);
    expect(etiquetaPuntaje(resLejana.puntaje)).toBe('Baja');
  });

  it('genera alerta cuando el valor de la oportunidad supera la capacidad residual', () => {
    const perfil = crearPerfil();
    const op = crearOportunidad({ valor: 450_000_000 });

    const res = puntuar(op, perfil, { capacidadCOP: 200_000_000 }, '2026-04-06');
    expect(res.alertas.some((a) => a.includes('Supera tu capacidad'))).toBe(true);
    expect(res.puntaje).toBeLessThan(100);
  });

  it('genera alertas para presupuesto no definido, modalidad directa y datos abiertos sin fecha de cierre', () => {
    const perfil = crearPerfil();
    const op = crearOportunidad({
      valor: 0,
      modalidad: 'Contratación Directa',
      origen: 'SECOP2_ABIERTO'
    });

    const res = puntuar(op, perfil, {}, '2026-04-06');
    expect(res.alertas.some((a) => a.includes('Presupuesto no definido'))).toBe(true);
    expect(res.alertas.some((a) => a.includes('Modalidad no competitiva'))).toBe(true);
    expect(res.alertas.some((a) => a.includes('fecha de cierre'))).toBe(true);
  });

  it('construye la consulta Socrata aplicando filtros de códigos, palabras, exclusiones, departamentos, rango y modalidades', () => {
    const perfil = crearPerfil();
    const url = construirConsulta(perfil, '2026-04-10');
    const where = new URL(url).searchParams.get('$where') ?? '';

    expect(url).toContain('https://www.datos.gov.co/resource/p6dx-8zbt.json');
    expect(where).toContain("fecha_de_publicacion_del>='2026-03-11T00:00:00'");
    expect(where).toContain("modalidad_de_contratacion in('Licitación pública','Licitación pública Obra Publica')");
    expect(where).toContain("departamento_entidad in('Antioquia')");
    expect(where).toContain('precio_base>=100000000');
    expect(where).toContain('precio_base<=500000000');
    expect(where).toContain("starts_with(codigo_principal_de_categoria,'V1.721410')");
    expect(where).toContain("like '%PAVIMENTACION%'");
    expect(where).toContain("NOT upper(nombre_del_procedimiento) like '%INTERVENTORIA%'");
  });

  it('extrae códigos UNSPSC válidos y normaliza registros crudos de SECOP II', () => {
    expect(codigosDe('7214, 72.14.10; 1, abc')).toEqual(['7214', '721410']);

    const norm = normalizarRegistro({
      id_del_proceso: 'CO1.REQ.123',
      referencia_del_proceso: 'REF-123',
      entidad: 'Alcaldía de Medellín',
      nombre_del_procedimiento: 'Mantenimiento vial',
      codigo_principal_de_categoria: 'V1.72141000',
      precio_base: '150000000',
      modalidad_de_contratacion: 'Licitación pública',
      departamento_entidad: 'Antioquia',
      fecha_de_publicacion_del: '2026-04-01T10:20:30.000',
      fase: 'Presentación de ofertas',
      urlproceso: { url: 'https://community.secop.gov.co/proceso/123' }
    });

    expect(norm.id).toBe('CO1.REQ.123');
    expect(norm.valor).toBe(150_000_000);
    expect(norm.publicada).toBe('2026-04-01');
    expect(norm.enlace).toBe('https://community.secop.gov.co/proceso/123');
    expect(norm.origen).toBe('SECOP2_ABIERTO');
  });
});
