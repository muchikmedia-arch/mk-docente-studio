'use strict';
// Genera las fichas en Word (.docx) con el formato del Anexo N.° 3.
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  AlignmentType, VerticalAlign, ShadingType, Header, TabStopType, TableLayoutType,
} = require('docx');

const ANCHO = 9638; // ancho útil en twips (A4 con márgenes de ~2 cm)
const LINEA = { style: BorderStyle.SINGLE, size: 6, color: '000000' };
const BORDES = { top: LINEA, bottom: LINEA, left: LINEA, right: LINEA, insideHorizontal: LINEA, insideVertical: LINEA };
const SIN_BORDE = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' };
const GRIS = { type: ShadingType.CLEAR, color: 'auto', fill: 'EEEEEE' };

const FRECUENCIA = [['S', 'Siempre'], ['O', 'Ocasionalmente'], ['C', 'Casi Nunca']];
const SITUACION = [
  ['AC', 'Sí, en relación con sus aprendizajes y comportamiento'],
  ['C', 'Sí, en relación con su comportamiento'],
  ['N', 'No ha sido afectado'],
];
const ITEMS_FAMILIA = {
  participa: 'La familia participa de las actividades del aula/ la escuela',
  comunicacion: 'Existe una comunicación fluida entre el docente y la familia',
  situacion: 'La situación familiar ha afectado el desenvolvimiento del estudiante en la escuela',
  apoyo: 'La familia brinda apoyo específico al estudiante en relación a su aprendizaje y su comportamiento',
};
const ITEMS_ASISTENCIA = {
  asistencia: 'El estudiante asiste a la escuela regularmente.',
  puntualidad: 'El estudiante llega a la escuela puntualmente.',
  justifica: 'Cuando el estudiante falta o llega tarde justifica su tardanza o inasistencias.',
};

// ---------------------------------------------------------------- ayudas
function textoIE(ie) {
  const t = String(ie || '').trim();
  if (!t) return '';
  return /^(i\.?\s?e\.?|instituci|colegio|escuela|cetpro|pronoei|cei\b|ceba|c\.?e\.?b\.?a)/i.test(t) ? t : 'I.E. ' + t;
}
function runs(texto, op = {}) {
  const partes = String(texto ?? '').split('\n');
  return partes.map((t, i) => new TextRun({ text: t, break: i > 0 ? 1 : undefined, ...op }));
}
function p(texto, op = {}) {
  const { bold, italics, size, align, after = 0, before = 0, color } = op;
  return new Paragraph({
    alignment: align,
    spacing: { before, after, line: 252 },
    children: Array.isArray(texto) ? texto : runs(texto, { bold, italics, size, color }),
  });
}
function celda(children, op = {}) {
  const { w, span, rowSpan, gris, centro, vcentro } = op;
  const hijos = (Array.isArray(children) ? children : [children]).map((c) =>
    typeof c === 'string' ? p(c, { align: centro ? AlignmentType.CENTER : undefined, bold: op.bold }) : c);
  return new TableCell({
    children: hijos.length ? hijos : [p('')],
    width: w ? { size: w, type: WidthType.DXA } : undefined,
    columnSpan: span,
    rowSpan,
    shading: gris ? GRIS : undefined,
    verticalAlign: vcentro || gris ? VerticalAlign.CENTER : VerticalAlign.TOP,
    margins: { top: 45, bottom: 45, left: 90, right: 90 },
  });
}
function tabla(filas, anchos, cab = 0) {
  return new Table({
    width: { size: ANCHO, type: WidthType.DXA },
    columnWidths: anchos,
    layout: TableLayoutType.FIXED,
    borders: BORDES,
    rows: filas.map((r, i) => new TableRow({ children: r, cantSplit: true, tableHeader: i < cab })),
  });
}
const pct = (arr) => {
  const ws = arr.map((x) => Math.round((ANCHO * x) / 100));
  ws[ws.length - 1] = ANCHO - ws.slice(0, -1).reduce((a, b) => a + b, 0);
  return ws;
};
function marca(on, etiqueta) {
  return new Paragraph({
    spacing: { line: 240 },
    children: [
      new TextRun({ text: on ? '☒' : '☐', font: 'Segoe UI Symbol', size: 18 }),
      new TextRun({ text: ' ' + etiqueta, size: 16 }),
    ],
  });
}
function seccion(num, titulo) {
  return new Paragraph({
    keepNext: true,
    spacing: { before: 200, after: 80 },
    tabStops: [{ type: TabStopType.LEFT, position: 440 }],
    children: [new TextRun({ text: num, bold: true }), new TextRun({ text: '\t' + titulo, bold: true })],
  });
}
function etiqueta(texto, extra) {
  const ch = [new TextRun({ text: texto })];
  if (extra) ch.push(new TextRun({ text: ' ' + extra, italics: true }));
  return new Paragraph({ keepNext: true, spacing: { before: 110, after: 40 }, children: ch });
}
function caja(texto) {
  return tabla([[celda([p(texto || ' ')], { w: ANCHO })]], [ANCHO]);
}

// ---------------------------------------------------------------- una ficha
function contenidoFicha(f) {
  const out = [];
  out.push(p([new TextRun({ text: 'ANEXO N° 3', bold: true, size: 21 })], { align: AlignmentType.CENTER }));
  out.push(p([new TextRun({ text: 'FICHA DE TRAYECTORIA EDUCATIVA DEL ESTUDIANTE', bold: true, size: 21 })], { align: AlignmentType.CENTER }));
  out.push(p([new TextRun({ text: 'AÑO ' + (f.anio || ''), bold: true, size: 21 })], { align: AlignmentType.CENTER, after: 160 }));
  out.push(p('La presente ficha consigna información sobre tu estudiante respecto de su trayectoria en el año anterior.', { after: 40 }));

  // I. Datos generales
  out.push(seccion('I.', 'DATOS GENERALES'));
  const wD = pct([42, 58]);
  out.push(tabla([
    [celda('• NOMBRES Y APELLIDOS:', { w: wD[0] }), celda([p(f.nombre, { bold: true })], { w: wD[1] })],
    [celda('• EDAD:', { w: wD[0] }), celda(f.edad, { w: wD[1] })],
    [celda('• GRADO CURSADO:', { w: wD[0] }), celda(f.grado, { w: wD[1] })],
    [celda('• NÚMERO DE HERMANOS Y LUGAR QUE OCUPA:', { w: wD[0] }), celda(f.hermanos, { w: wD[1] })],
    ...(f.mostrarContacto ? [[celda('• CONTACTO DEL PADRE, MADRE O APODERADO:', { w: wD[0] }), celda(f.contacto, { w: wD[1] })]] : []),
  ], wD));

  // II. Estudiante y familia
  out.push(seccion('II.', 'ESTUDIANTE Y FAMILIA'));
  const wF = pct([24, 17, 18, 17, 24]);
  const itemCelda = (texto, nota) => celda([new Paragraph({
    spacing: { line: 240 },
    children: [new TextRun({ text: texto, size: 18 }), new TextRun({ text: ' ' + nota, italics: true, size: 17 })],
  })], { w: wF[0] });
  const filasF = [
    [celda('ÍTEMS', { w: wF[0], gris: true, centro: true, bold: true }),
      celda('Alternativas', { w: wF[1] + wF[2] + wF[3], span: 3, gris: true, centro: true, bold: true }),
      celda('Observaciones', { w: wF[4], gris: true, centro: true, bold: true })],
    [itemCelda('El estudiante vive con', '(marque una o más alternativas)'),
      celda([marca(f.viveCon.madre, 'Madre')], { w: wF[1] }),
      celda([marca(f.viveCon.padre, 'Padre')], { w: wF[2] }),
      celda([marca(f.viveCon.otro, 'Otro familiar o cuidador')], { w: wF[3] }),
      celda(f.obsViveCon, { w: wF[4] })],
  ];
  for (const it of f.familia) {
    const ops = it.item === 'situacion' ? SITUACION : FRECUENCIA;
    filasF.push([
      itemCelda(ITEMS_FAMILIA[it.item], '(marque sólo una)'),
      ...ops.map(([v, l], i) => celda([marca(it.v === v, l)], { w: wF[i + 1] })),
      celda(it.obs, { w: wF[4] }),
    ]);
  }
  out.push(tabla(filasF, wF, 1));

  // III. Estudiante
  out.push(seccion('III.', 'ESTUDIANTE'));
  out.push(etiqueta('Fortalezas, cualidades o intereses destacados durante el año escolar'));
  out.push(caja(f.fortalezas));
  out.push(etiqueta('Debilidades, limitaciones, o necesidades (emocionales, físicas u otras) identificadas en el estudiante'));
  out.push(caja(f.debilidades));
  out.push(etiqueta('Descripción de la relación del estudiante con sus compañeros en el aula, los recreos, y otras actividades.'));
  out.push(caja(f.relacion));

  // IV. Aprendizaje
  out.push(seccion('IV.', 'ESTUDIANTE Y APRENDIZAJE'));
  out.push(etiqueta('Avance del estudiante en sus aprendizajes'));
  const wA = pct([27, 73]);
  const filasA = [[celda('Áreas', { w: wA[0], gris: true, centro: true, bold: true }),
    celda('Calificación y descripción de los logros obtenidos', { w: wA[1], gris: true, centro: true, bold: true })]];
  for (const a of f.areas) {
    const ch = [];
    if (a.nota) ch.push(new TextRun({ text: a.nota, bold: true }));
    if (a.nota && a.texto) ch.push(new TextRun({ text: ' – ' }));
    if (a.texto) ch.push(...runs(a.texto));
    const parrafos = [new Paragraph({ spacing: { line: 252 }, children: ch.length ? ch : [new TextRun('')] })];
    if (a.extra) parrafos.push(p(a.extra, { before: 40 }));
    filasA.push([celda(a.nombre, { w: wA[0] }), celda(parrafos, { w: wA[1] })]);
  }
  filasA.push([celda('Otras', { w: wA[0] }), celda([p(f.otras), ...(f.otrasExtra ? [p(f.otrasExtra, { before: 40 })] : [])], { w: wA[1] })]);
  out.push(tabla(filasA, wA, 1));

  // V. Asistencia
  out.push(seccion('V.', 'REPORTE DE ASISTENCIA Y PUNTUALIDAD'));
  const wV = pct([27, 11, 17, 12, 33]);
  const filasV = [
    [celda('ÍTEMS', { w: wV[0], rowSpan: 2, gris: true, centro: true, bold: true }),
      celda('Alternativas', { w: wV[1] + wV[2] + wV[3], span: 3, gris: true, centro: true, bold: true }),
      celda('Describa brevemente', { w: wV[4], rowSpan: 2, gris: true, centro: true, bold: true })],
    [['Siempre', wV[1]], ['Ocasionalmente', wV[2]], ['Casi Nunca', wV[3]]].map(([t, w]) =>
      celda([p(t, { bold: true, size: 16, align: AlignmentType.CENTER })], { w, gris: true })),
  ];
  for (const it of f.asistencia) {
    filasV.push([
      celda([p(ITEMS_ASISTENCIA[it.item], { size: 18 })], { w: wV[0] }),
      ...FRECUENCIA.map(([v], i) => celda([p(it.v === v ? 'X' : '', { bold: true, align: AlignmentType.CENTER, size: 22 })], { w: wV[i + 1], vcentro: true })),
      celda(it.desc, { w: wV[4] }),
    ]);
  }
  out.push(tabla(filasV, wV, 2));

  // VI. Conducta
  out.push(seccion('VI.', 'NOTA DE CONDUCTA'));
  const wC = pct([22, 78]);
  out.push(tabla([
    [celda('Nota obtenida', { w: wC[0], gris: true, centro: true, bold: true }), celda('Descripción', { w: wC[1], gris: true, centro: true, bold: true })],
    [celda([p(f.conducta, { bold: true, align: AlignmentType.CENTER, size: 22 })], { w: wC[0], vcentro: true }), celda(f.conductaDesc, { w: wC[1] })],
  ], wC, 1));

  // VII. Barreras y apoyos
  out.push(seccion('VII.', 'BARRERAS Y APOYOS EDUCATIVOS'));
  out.push(etiqueta('Barrera educativa que enfrenta el estudiante', '(describir)'));
  out.push(caja(f.barrera));
  out.push(etiqueta('Apoyo educativo que requiere el estudiante', '(describir)'));
  out.push(caja(f.apoyo));

  // VIII. Recomendaciones
  out.push(seccion('VIII.', 'RECOMENDACIONES PARA EL NUEVO GRADO'));
  out.push(caja(f.recomendaciones));

  if (f.firma) {
    out.push(p('', { before: 700 }));
    out.push(p('______________________________________'));
    out.push(p('Firma del docente / tutor(a)'));
    if (f.docente) out.push(p(f.docente));
  }
  return out;
}

function encabezado(f) {
  if (!f.encabezado) return undefined;
  return {
    default: new Header({
      children: [new Paragraph({
        tabStops: [{ type: TabStopType.RIGHT, position: ANCHO }],
        border: { bottom: { style: BorderStyle.SINGLE, size: 4, color: '888888', space: 2 } },
        children: [
          new TextRun({ text: 'Anexo N.° 3 – R.M. N.° 751-2026-MINEDU', size: 15, color: '444444' }),
          new TextRun({ text: '\t' + textoIE(f.ie), size: 15, color: '444444' }),
        ],
      })],
    }),
  };
}

async function crearDocx(fichas) {
  const doc = new Document({
    creator: 'MK Docente Studio — Muchik Media | Apps',
    title: 'Fichas de trayectoria educativa',
    styles: { default: { document: { run: { font: 'Arial', size: 19 } } } },
    sections: fichas.map((f) => ({
      properties: {
        page: {
          size: { width: 11906, height: 16838 },
          margin: { top: 1000, bottom: 900, left: 1134, right: 1134, header: 500 },
        },
      },
      headers: encabezado(f),
      children: contenidoFicha(f),
    })),
  });
  return Packer.toBuffer(doc);
}

module.exports = { crearDocx };
