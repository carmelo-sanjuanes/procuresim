// Generador del borrador de Acta (bilateral) o Resolución (unilateral) de Liquidación en Word.
import { Document, Packer, Paragraph, TextRun, HeadingLevel, AlignmentType } from 'docx';
import { saveAs } from 'file-saver';
import { SMMLV_2026 } from '../domain/constants';

export interface DatosActaLiquidacion {
  entidad: string;
  nit: string;
  contratista: string;
  objeto: string;
  numeroContrato: string;
  valorContrato: number;
  tipoLiquidacion: 'BILATERAL_MUTUO_ACUERDO' | 'UNILATERAL_POR_RESOLUCION';
  constanciaRecibo: string;
  etiquetaTipologia: string;
  salvedades: string;
  supervisor: string;
}

/** Quita caracteres de control que vuelven inválido el XML de Word. */
const limpio = (t: string) => t.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, '');
const txt = (t?: string, respaldo = 'Por definir') => {
  const s = t ? limpio(t).trim() : '';
  return s || respaldo;
};

const p = (text: string, bold = false) =>
  new Paragraph({ spacing: { after: 160 }, children: [new TextRun({ text: limpio(text), bold })] });
const h = (text: string) =>
  new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(limpio(text))] });

export const construirActaLiquidacion = (d: DatosActaLiquidacion): Document => {
  const bilateral = d.tipoLiquidacion === 'BILATERAL_MUTUO_ACUERDO';
  const nitLimpio = limpio(d.nit || '').trim();
  const valorValido = Number.isFinite(d.valorContrato) && d.valorContrato >= 0;
  const valorTexto = valorValido
    ? `$${d.valorContrato.toLocaleString('es-CO')} COP (${(d.valorContrato / SMMLV_2026).toFixed(1)} SMMLV 2026)`
    : 'Por definir';

  return new Document({
    sections: [
      {
        children: [
          new Paragraph({
            heading: HeadingLevel.TITLE,
            alignment: AlignmentType.CENTER,
            children: [
              new TextRun({
                text: bilateral ? 'ACTA DE LIQUIDACIÓN BILATERAL' : 'RESOLUCIÓN DE LIQUIDACIÓN UNILATERAL',
                bold: true
              })
            ]
          }),
          p(`Entidad contratante: ${txt(d.entidad)}${nitLimpio ? ` — NIT ${nitLimpio}` : ''}`),
          p(`Contratista: ${txt(d.contratista)}`),
          p(`Contrato N° ${txt(d.numeroContrato)}`),
          p(`Objeto: ${txt(d.objeto)}`),
          p(`Tipología del objeto: ${txt(d.etiquetaTipologia)}`),
          p(`Valor del contrato: ${valorTexto}`),
          h('Fundamento'),
          p(
            bilateral
              ? 'La liquidación de común acuerdo se realiza dentro del término pactado o, a falta de este, dentro de los cuatro (4) meses siguientes a la terminación (Art. 11 Ley 1150 de 2007).'
              : 'Vencido el término de la liquidación bilateral sin acuerdo, o ante la inasistencia del contratista, la entidad liquida unilateralmente dentro de los dos (2) meses siguientes (Art. 11 Ley 1150 de 2007), mediante acto administrativo motivado sujeto a recurso de reposición.'
          ),
          h('Recibo de la prestación'),
          p(txt(d.constanciaRecibo)),
          h('Balance económico'),
          p(
            'Valores ejecutados, pagos realizados, saldos a favor o en contra y liberación de recursos: por conciliar y certificar por la Supervisión y la Tesorería.'
          ),
          h('Salvedades'),
          p(txt(d.salvedades, 'Sin salvedades registradas.')),
          h('Firmas'),
          p(`Supervisor: ${txt(d.supervisor)}`),
          p('Ordenador del gasto: ______________________'),
          p(bilateral ? 'Contratista: ______________________' : 'Notifíquese al contratista y a la aseguradora garante.')
        ]
      }
    ]
  });
};

export const descargarActaLiquidacionWord = async (d: DatosActaLiquidacion) => {
  const bilateral = d.tipoLiquidacion === 'BILATERAL_MUTUO_ACUERDO';
  const blob = await Packer.toBlob(construirActaLiquidacion(d));
  const numContrato = txt(d.numeroContrato, 'sin_numero').replace(/[^\w-]/g, '_');
  saveAs(blob, `${bilateral ? 'Acta_Liquidacion' : 'Resolucion_Liquidacion'}_${numContrato}.docx`);
};
