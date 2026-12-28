'use strict';
// Word a partir del modelo de documento (Informe pedagógico, Resumen del aula).
// El modelo está descrito en src/renderer/js/modelo.js.
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  AlignmentType, VerticalAlign, ShadingType, Header, TableLayoutType, ImageRun, HeightRule, LineRuleType, PageBreak,
} = require('docx');
const { MEDIDAS, logoMinedu } = require('./logo');

const mm = (v) => Math.round((v * 1440) / 25.4);
const PAGINA = { ancho: 11906, alto: 16838 };
const ANCHO = PAGINA.ancho - mm(MEDIDAS.izq) - mm(MEDIDAS.der);
const T10 = 20;
const SENCILLO = { line: 240, lineRule: LineRuleType.AUTO };
const GRIS = { type: ShadingType.CLEAR, color: 'auto', fill: 'F2F2F2' };
const linea = (color, size = 4) => ({ style: BorderStyle.SINGLE, size, color });
const BORDES_T = (() => { const l = linea('BFBFBF'); return { top: l, bottom: l, left: l, right: l, insideHorizontal: l, insideVertical: l }; })();
const BORDES_CAJA = (() => { const l = linea('000000', 6); return { top: l, bottom: l, left: l, right: l, insideHorizontal: l, insideVertical: l }; })();

function aRuns(c) {
  if (c == null) return [];
  if (Array.isArray(c)) return c;
  if (typeof c === 'object') {
    if (c.r) return c.r;
    if (c.x != null) return [c];
    if (c.texto != null) return [{ x: String(c.texto), b: c.b, i: c.i }];
    return [];
  }
  return [{ x: String(c) }];
}
function textRuns(runs, extra = {}) {
  const out = [];
  for (const r of aRuns(runs)) {
    String(r.x ?? '').split('\n').forEach((t, i) => {
      const color = [r.color, extra.color].find((c) => typeof c === 'string' && /^[0-9a-f]{6}$/i.test(c));
      out.push(new TextRun({ text: t, bold: !!(r.b || extra.b), italics: !!(r.i || extra.i), size: extra.size || T10, color, break: i > 0 ? 1 : undefined }));
    });
  }
  return out.length ? out : [new TextRun({ text: '', size: T10 })];
}
const ALINEA = { j: AlignmentType.JUSTIFIED, c: AlignmentType.CENTER, l: AlignmentType.LEFT };

function parrafo(runs, op = {}) {
  return new Paragraph({
    alignment: op.align ? ALINEA[op.align] : AlignmentType.JUSTIFIED,
    keepNext: op.keepNext,
    indent: op.indent,
    spacing: { before: op.antes != null ? mm(op.antes) : 0, after: op.despues != null ? mm(op.despues) : mm(1.6), ...SENCILLO },
    children: textRuns(runs, op),
  });
}

function tabla(b) {
  const anchos = b.anchos.map((p) => Math.round((ANCHO * p) / 100));
  anchos[anchos.length - 1] = ANCHO - anchos.slice(0, -1).reduce((x, y) => x + y, 0);
  const cab = b.cab || 0;
  const filas = b.filas.map((f, i) => {
    const banda = b.bandas && i >= cab && (i - cab) % 2 === 0;
    let col = 0;
    const celdas = f.map((c) => {
      const o = c && typeof c === 'object' && !Array.isArray(c) ? c : {};
      const span = o.span > 1 ? o.span : 1;
      const w = anchos.slice(col, col + span).reduce((x, y) => x + y, 0);
      const primera = col === 0;
      col += span;
      const fondo = typeof o.fondo === 'string' && /^[0-9a-f]{6}$/i.test(o.fondo) ? { type: ShadingType.CLEAR, color: 'auto', fill: o.fondo.toUpperCase() } : null;
      const centro = o.c || (b.chico && !primera && !o.izq);
      return new TableCell({
        width: { size: w, type: WidthType.DXA },
        columnSpan: span > 1 ? span : undefined,
        shading: fondo || (banda || o.gris ? GRIS : undefined),
        verticalAlign: centro || b.chico ? VerticalAlign.CENTER : VerticalAlign.TOP,
        margins: b.chico ? { top: 10, bottom: 10, left: primera ? 50 : 8, right: 8 } : { top: 40, bottom: 50, left: 100, right: 100 },
        children: [new Paragraph({
          alignment: centro ? AlignmentType.CENTER : AlignmentType.LEFT,
          keepNext: i < cab,
          spacing: { before: 0, after: 0, ...SENCILLO },
          children: textRuns(c, { b: o.b, i: o.i, color: o.color, size: b.chico ? 14 : undefined }),
        })],
      });
    });
    return new TableRow({ children: celdas, cantSplit: true, tableHeader: i < cab });
  });
  return new Table({
    width: { size: ANCHO, type: WidthType.DXA },
    columnWidths: anchos,
    layout: TableLayoutType.FIXED,
    borders: BORDES_T,
    rows: filas,
  });
}

function caja(b) {
  return new Table({
    width: { size: ANCHO, type: WidthType.DXA },
    columnWidths: [ANCHO],
    layout: TableLayoutType.FIXED,
    borders: BORDES_CAJA,
    rows: [new TableRow({
      cantSplit: true,
      height: { value: mm(b.alto || 14), rule: HeightRule.ATLEAST },
      children: [new TableCell({
        width: { size: ANCHO, type: WidthType.DXA },
        margins: { top: 80, bottom: 80, left: 130, right: 130 },
        children: [parrafo(b.r, { despues: 0 })],
      })],
    })],
  });
}
const SIN_BORDE = (() => { const l = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' }; return { top: l, bottom: l, left: l, right: l, insideHorizontal: l, insideVertical: l }; })();
function firmas(b) {
  const n = b.nombres.length || 1;
  const w = Math.floor(ANCHO / n);
  const anchos = b.nombres.map((_, i) => (i === n - 1 ? ANCHO - w * (n - 1) : w));
  return new Table({
    width: { size: ANCHO, type: WidthType.DXA },
    columnWidths: anchos,
    layout: TableLayoutType.FIXED,
    borders: SIN_BORDE,
    rows: [new TableRow({
      cantSplit: true,
      children: b.nombres.map((nom, i) => new TableCell({
        width: { size: anchos[i], type: WidthType.DXA },
        margins: { top: 0, bottom: 0, left: mm(5), right: mm(5) },
        borders: SIN_BORDE,
        children: [new Paragraph({
          alignment: AlignmentType.CENTER,
          border: nom ? { top: { style: BorderStyle.SINGLE, size: 6, color: '000000', space: 2 } } : undefined,
          spacing: { before: 0, after: 0, ...SENCILLO },
          children: nom ? textRuns(nom, { size: 18 }) : [new TextRun({ text: '', size: 18 })],
        })],
      })),
    })],
  });
}
const separador = () => { const p = new Paragraph({ spacing: { before: 0, after: mm(2.4), ...SENCILLO }, children: [new TextRun({ text: '', size: 8 })] }); p._final = true; return p; };

function contenido(m) {
  const out = [];
  for (const b of m.bloques) {
    switch (b.t) {
      case 'titulo':
        b.lineas.forEach((l, i) => out.push(parrafo([{ x: l, b: true }], { align: 'c', size: 22, despues: i === b.lineas.length - 1 ? 1.5 : 0 })));
        break;
      case 'p': out.push(parrafo(b.r, { align: b.align || 'j', antes: b.antes, despues: b.despues, keepNext: !!b.keep, indent: b.sangria ? { left: mm(b.sangria) } : undefined })); break;
      case 'vineta':
        out.push(new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          keepNext: !!b.keep,
          indent: { left: mm(12.7), hanging: mm(6.3) },
          spacing: { before: 0, after: mm(1.6), ...SENCILLO },
          children: [new TextRun({ text: '•\t', size: T10 }), ...textRuns(b.r)],
        }));
        break;
      case 'h': out.push(parrafo([{ x: b.texto, b: true }], { align: 'l', antes: 3.6, despues: 1.6, keepNext: true })); break;
      case 'h2': out.push(parrafo([{ x: b.texto, b: true }], { align: 'l', antes: 2.6, despues: 1.2, keepNext: true })); break;
      case 'tabla': out.push(tabla(b), separador()); break;
      case 'caja': out.push(caja(b), separador()); break;
      case 'salto': out.push(new Paragraph({ children: [new PageBreak()] })); break;
      case 'firmas':
        out.push(new Paragraph({ keepNext: true, spacing: { before: mm(b.antes ?? 16), after: 0, ...SENCILLO }, children: [new TextRun({ text: '', size: 8 })] }));
        out.push(firmas(b), separador());
        break;
      default: break;
    }
  }
  // El documento termina con una tabla: el párrafo final debe ser mínimo para no abrir otra página
  if (out.length && out[out.length - 1]._final) out[out.length - 1] = new Paragraph({ spacing: { before: 0, after: 0, line: 20, lineRule: LineRuleType.EXACT }, children: [new TextRun({ text: '', size: 2 })] });
  return out;
}

function encabezado(m) {
  if (!m.logo) return undefined;
  const px = (v) => (v / 25.4) * 96;
  return {
    default: new Header({
      children: [new Paragraph({
        spacing: { before: 0, after: 0, ...SENCILLO },
        children: [new ImageRun({
          type: 'jpg',
          data: logoMinedu(),
          transformation: { width: px(MEDIDAS.logoAncho), height: px(MEDIDAS.logoAlto) },
          altText: { name: 'Logo', title: 'Ministerio de Educación', description: 'Ministerio de Educación' },
        })],
      })],
    }),
  };
}

async function crearDocxModelo(modelos, titulo = 'Documento') {
  const doc = new Document({
    creator: 'MK Docente Studio — Muchik Media | Apps',
    title: titulo,
    styles: { default: { document: { run: { font: 'Arial', size: T10 } } } },
    sections: modelos.map((m) => ({
      properties: {
        page: {
          size: { width: PAGINA.ancho, height: PAGINA.alto },
          margin: {
            top: mm(m.logo ? MEDIDAS.sup : MEDIDAS.supSinLogo),
            bottom: mm(MEDIDAS.inf),
            left: mm(MEDIDAS.izq),
            right: mm(MEDIDAS.der),
            header: mm(MEDIDAS.logoArriba),
            footer: mm(6),
          },
        },
      },
      headers: encabezado(m),
      children: contenido(m),
    })),
  });
  return Packer.toBuffer(doc);
}

module.exports = { crearDocxModelo };
