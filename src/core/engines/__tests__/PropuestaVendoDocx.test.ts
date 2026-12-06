import { describe, it, expect } from 'vitest';
import { Packer } from 'docx';
import { construirPropuesta } from '../PropuestaVendoDocx';
import { DATOS_VENDO_INICIALES, type DatosVendo } from '../../domain/vendo';

function crearDatos(overrides: Partial<DatosVendo> = {}): DatosVendo {
  return {
    ...DATOS_VENDO_INICIALES,
    checks: { ...DATOS_VENDO_INICIALES.checks, ...overrides.checks },
    campos: { ...DATOS_VENDO_INICIALES.campos, ...overrides.campos },
    contratos: overrides.contratos ?? [],
    riesgos: overrides.riesgos ?? {},
    observaciones: overrides.observaciones ?? {},
    tipoAlianza: overrides.tipoAlianza ?? '',
    miembros: overrides.miembros ?? [],
    partidas: overrides.partidas ?? [],
    actas: overrides.actas ?? []
  };
}

describe('PropuestaVendoDocx.construirPropuesta', () => {
  it('genera documento válido con datos vacíos marcando [PENDIENTE] y bloqueando firma de declaración', async () => {
    const doc = construirPropuesta(crearDatos());
    const serialized = JSON.stringify(doc);

    expect(serialized).toContain('[PENDIENTE]');
    expect(serialized).toContain('NO FIRMAR ESTA DECLARACIÓN');

    const buf = await Packer.toBuffer(doc);
    expect(buf.byteLength).toBeGreaterThan(0);
    expect(buf.subarray(0, 2).toString()).toBe('PK');
  });

  it('evita "$ NaN" cuando gs_valor no es numérico y protege contra montos negativos', async () => {
    const doc = construirPropuesta(
      crearDatos({
        campos: {
          gs_valor: 'no-numerico',
          p_numero: 'SA-2026-01'
        },
        contratos: [
          {
            id: 'c1',
            objeto: 'Suministro',
            cliente: 'Entidad X',
            valorCOP: -50_000_000,
            anio: 2025,
            unspsc: '43211500'
          }
        ]
      })
    );

    const serialized = JSON.stringify(doc);
    expect(serialized).not.toContain('NaN');
    expect(serialized).not.toContain('-50.000.000');

    const docNegGs = construirPropuesta(
      crearDatos({ campos: { gs_valor: '-1000000' } })
    );
    expect(JSON.stringify(docNegGs)).not.toContain('-1.000.000');

    const buf = await Packer.toBuffer(doc);
    expect(buf.byteLength).toBeGreaterThan(0);
  });

  it('sanea caracteres de control XML en campos de texto', async () => {
    const doc = construirPropuesta(
      crearDatos({
        campos: {
          p_numero: 'LP\u0000-2026\u0007',
          p_objeto: 'Objeto\u000Bcon\u001Fcontrol',
          p_entidad: 'Entidad\uFFFEPrueba',
          q_razon: 'Empresa\u0008SAS',
          q_rep: 'Rep\u000CLegal'
        }
      })
    );

    const serialized = JSON.stringify(doc);
    expect(serialized).not.toMatch(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/);

    const buf = await Packer.toBuffer(doc);
    expect(buf.byteLength).toBeGreaterThan(0);
  });

  it('incluye cláusula de solidaridad Art. 7 Ley 80 para consorcio y unión temporal y advierte si porcentajes !== 100%', async () => {
    const docConsorcio = construirPropuesta(
      crearDatos({
        tipoAlianza: 'CONSORCIO',
        miembros: [
          {
            id: 'm1',
            razonSocial: 'Alfa SAS',
            nit: '900111222-1',
            porcentaje: 60,
            experienciaSMMLV: 120,
            esLider: true,
            actividades: 'Obra civil'
          },
          {
            id: 'm2',
            razonSocial: 'Beta Ltda',
            nit: '900333444-2',
            porcentaje: 30,
            experienciaSMMLV: 80,
            esLider: false,
            actividades: 'Eléctrica'
          }
        ]
      })
    );

    const txtConsorcio = JSON.stringify(docConsorcio);
    expect(txtConsorcio).toContain('Art. 7, numeral 1, Ley 80 de 1993');
    expect(txtConsorcio).toContain('[REVISAR] Las participaciones no suman 100 %');

    const docUT = construirPropuesta(
      crearDatos({
        tipoAlianza: 'UNION_TEMPORAL',
        miembros: [
          {
            id: 'm1',
            razonSocial: 'Alfa SAS',
            nit: '900111222-1',
            porcentaje: 50,
            experienciaSMMLV: 100,
            esLider: true,
            actividades: 'Diseño'
          },
          {
            id: 'm2',
            razonSocial: 'Beta Ltda',
            nit: '900333444-2',
            porcentaje: 50,
            experienciaSMMLV: 100,
            esLider: false,
            actividades: 'Ejecución'
          }
        ]
      })
    );

    const txtUT = JSON.stringify(docUT);
    expect(txtUT).toContain('Art. 7, numeral 2, Ley 80 de 1993');
    expect(txtUT).not.toContain('no suman 100 %');
  });
});
