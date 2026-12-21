'use strict';
// Genera las fichas en Word (.docx) con el formato del Anexo N.° 3.
const {
  Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, WidthType, BorderStyle,
  AlignmentType, VerticalAlign, ShadingType, Header, TabStopType, TableLayoutType, ImageRun, HeightRule, LineRuleType,
} = require('docx');
const { MEDIDAS, logoMinedu } = require('./logo');

// Medidas del Anexo N.° 3 oficial: Arial 11 pt en títulos y textos, 9 pt en las
// tablas, encabezados de tabla en gris F2F2F2 y líneas de 0,5 pt.
const mm = (v) => Math.round((v * 1440) / 25.4); // milímetros a twips
const PAGINA = { ancho: 11906, alto: 16838 };
const ANCHO = PAGINA.ancho - mm(MEDIDAS.izq) - mm(MEDIDAS.der); // ancho útil en twips
const LINEA = { style: BorderStyle.SINGLE, size: 4, color: '000000' };
const BORDES = { top: LINEA, bottom: LINEA, left: LINEA, right: LINEA, insideHorizontal: LINEA, insideVertical: LINEA };
const GRIS = { type: ShadingType.CLEAR, color: 'auto', fill: 'F2F2F2' };
// Interlineado sencillo. Se indica "auto" de forma explícita: sin eso, LibreOffice
// lo toma como exacto y recorta el logo del encabezado.
const SENCILLO = { line: 240, lineRule: LineRuleType.AUTO };
const T9 = 18; // 9 pt (tablas)
const T10 = 20; // 10 pt (texto dentro de los recuadros)
const SANGRIA_SEC = mm(6.4); // donde empieza el número romano
const TAB_SEC = mm(19.1); // donde empieza el título de la sección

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
function runs(texto, op = {}) {
  const partes = String(texto ?? '').split('\n');
  return partes.map((t, i) => new TextRun({ text: t, break: i > 0 ? 1 : undefined, ...op }));
}
function p(texto, op = {}) {
  const { bold, italics, size, align, after = 0, before = 0, color, keepNext, indent } = op;
  return new Paragraph({
    alignment: align,
    keepNext,
    indent,
    spacing: { before, after, ...SENCILLO },
    children: Array.isArray(texto) ? texto : runs(texto, { bold, italics, size, color }),
  });
}
// Texto de tabla (9 pt)
const pt = (texto, op = {}) => p(texto, { size: T9, ...op });
function celda(children, op = {}) {
  const { w, span, rowSpan, gris, centro, vcentro, bold } = op;
  // Las celdas de encabezado (grises y centradas) se mantienen con la fila siguiente,
  // para que el encabezado de una tabla no quede solo al final de una página.
  const cab = gris && centro;
  const hijos = (Array.isArray(children) ? children : [children]).map((c) =>
    typeof c === 'string' ? pt(c, { align: centro ? AlignmentType.CENTER : undefined, bold, keepNext: cab }) : c);
  return new TableCell({
    children: hijos.length ? hijos : [pt('')],
    width: w ? { size: w, type: WidthType.DXA } : undefined,
    columnSpan: span,
    rowSpan,
    shading: gris ? GRIS : undefined,
    verticalAlign: vcentro || (gris && centro) ? VerticalAlign.CENTER : VerticalAlign.TOP,
    margins: { top: 26, bottom: 38, left: 100, right: 100 },
  });
}
function tabla(filas, anchos, cab = 0, alto) {
  return new Table({
    width: { size: ANCHO, type: WidthType.DXA },
    columnWidths: anchos,
    layout: TableLayoutType.FIXED,
    borders: BORDES,
    rows: filas.map((r, i) => new TableRow({
      children: r,
      cantSplit: true,
      tableHeader: i < cab,
      height: alto ? { value: alto, rule: HeightRule.ATLEAST } : undefined,
    })),
  });
}
const pct = (arr) => {
  const ws = arr.map((x) => Math.round((ANCHO * x) / 100));
  ws[ws.length - 1] = ANCHO - ws.slice(0, -1).reduce((a, b) => a + b, 0);
  return ws;
};
function marca(on, etiqueta) {
  return new Paragraph({
    spacing: { ...SENCILLO },
    indent: { left: 230, hanging: 230 },
    children: [
      new TextRun({ text: on ? '☒' : '☐', font: 'Segoe UI Symbol', size: T9 }),
      new TextRun({ text: '\t' + etiqueta, size: T9 }),
    ],
  });
}
function seccion(num, titulo, antes = mm(4)) {
  return new Paragraph({
    keepNext: true,
    indent: { left: SANGRIA_SEC },
    spacing: { before: antes, after: mm(2.2) },
    tabStops: [{ type: TabStopType.LEFT, position: TAB_SEC }],
    children: [new TextRun({ text: num, bold: true }), new TextRun({ text: '\t' + titulo, bold: true })],
  });
}
function etiqueta(texto, extra, antes = mm(3.5)) {
  const ch = [new TextRun({ text: texto })];
  if (extra) ch.push(new TextRun({ text: ' ' + extra, italics: true }));
  return new Paragraph({ keepNext: true, spacing: { before: antes, after: 0 }, children: ch });
}
// Recuadro para escribir (con la altura mínima del formato oficial)
function caja(texto, alto = mm(11)) {
  return tabla([[celda([p(texto || ' ', { size: T10 })], { w: ANCHO })]], [ANCHO], 0, alto);
}
// Celda gris con viñeta de "Datos generales"
function etiquetaDato(texto, w) {
  return celda([new Paragraph({
    spacing: { ...SENCILLO },
    indent: { left: mm(5.6), hanging: mm(3.6) },
    children: [new TextRun({ text: '•\t' + texto, size: T9 })],
  })], { w, gris: true });
}

// ---------------------------------------------------------------- una ficha
function contenidoFicha(f) {
  const out = [];
  const titulo = (t, after = 0) => p([new TextRun({ text: t, bold: true })], { align: AlignmentType.CENTER, after });
  out.push(titulo('ANEXO N° 3'));
  out.push(titulo('FICHA DE TRAYECTORIA EDUCATIVA DEL ESTUDIANTE'));
  out.push(titulo('AÑO ' + (f.anio || ''), mm(5)));
  out.push(p('La presente ficha consigna información sobre tu estudiante respecto de su trayectoria en el año anterior.', { align: AlignmentType.JUSTIFIED }));

  // I. Datos generales
  out.push(seccion('I.', 'DATOS GENERALES', mm(0.8)));
  const wD = pct([42.6, 57.4]);
  out.push(tabla([
    [etiquetaDato('NOMBRES Y APELLIDOS:', wD[0]), celda([pt(f.nombre, { bold: true })], { w: wD[1] })],
    [etiquetaDato('EDAD:', wD[0]), celda(f.edad, { w: wD[1] })],
    [etiquetaDato('GRADO CURSADO:', wD[0]), celda(f.grado, { w: wD[1] })],
    [etiquetaDato('NÚMERO DE HERMANOS Y LUGAR QUE OCUPA:', wD[0]), celda(f.hermanos, { w: wD[1] })],
    ...(f.mostrarContacto ? [[etiquetaDato('CONTACTO DEL PADRE, MADRE O APODERADO:', wD[0]), celda(f.contacto, { w: wD[1] })]] : []),
  ], wD));

  // II. Estudiante y familia
  out.push(seccion('II.', 'ESTUDIANTE Y FAMILIA'));
  const wF = pct([23, 18, 21, 17, 21]);
  const itemCelda = (texto, nota) => celda([new Paragraph({
    spacing: { ...SENCILLO },
    children: [new TextRun({ text: texto, size: T9 }), new TextRun({ text: ' ' + nota, italics: true, size: T9 })],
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
  out.push(etiqueta('Fortalezas, cualidades o intereses destacados durante el año escolar', null, 0));
  out.push(caja(f.fortalezas));
  out.push(etiqueta('Debilidades, limitaciones, o necesidades (emocionales, físicas u otras) identificadas en el estudiante'));
  out.push(caja(f.debilidades));
  out.push(etiqueta('Descripción de la relación del estudiante con sus compañeros en el aula, los recreos, y otras actividades.'));
  out.push(caja(f.relacion));

  // IV. Aprendizaje
  out.push(seccion('IV.', 'ESTUDIANTE Y APRENDIZAJE'));
  out.push(p('Avance del estudiante en sus aprendizajes', { keepNext: true, indent: { left: SANGRIA_SEC }, after: mm(0.6) }));
  const wA = pct([30.7, 69.3]);
  const filasA = [[celda('Áreas', { w: wA[0], gris: true, centro: true, bold: true }),
    celda('Calificación y descripción de los logros obtenidos', { w: wA[1], gris: true, centro: true, bold: true })]];
  for (const a of f.areas) {
    const ch = [];
    if (a.nota) ch.push(new TextRun({ text: a.nota, bold: true, size: T9 }));
    if (a.nota && a.texto) ch.push(new TextRun({ text: ' – ', size: T9 }));
    if (a.texto) ch.push(...runs(a.texto, { size: T9 }));
    const parrafos = [new Paragraph({ spacing: { ...SENCILLO }, children: ch.length ? ch : [new TextRun('')] })];
    if (a.extra) parrafos.push(pt(a.extra, { before: 40 }));
    filasA.push([celda(a.nombre, { w: wA[0] }), celda(parrafos, { w: wA[1] })]);
  }
  filasA.push([celda('Otras', { w: wA[0] }), celda([pt(f.otras), ...(f.otrasExtra ? [pt(f.otrasExtra, { before: 40 })] : [])], { w: wA[1] })]);
  out.push(tabla(filasA, wA, 1));

  // V. Asistencia
  out.push(seccion('V.', 'REPORTE DE ASISTENCIA Y PUNTUALIDAD'));
  const wV = pct([27, 12.9, 20.1, 15, 25]);
  const filasV = [
    [celda('ÍTEMS', { w: wV[0], rowSpan: 2, gris: true, centro: true, bold: true }),
      celda('Alternativas', { w: wV[1] + wV[2] + wV[3], span: 3, gris: true, centro: true, bold: true }),
      celda('Describa brevemente', { w: wV[4], rowSpan: 2, gris: true, centro: true, bold: true })],
    [['Siempre', wV[1]], ['Ocasionalmente', wV[2]], ['Casi Nunca', wV[3]]].map(([t, w]) =>
      celda(t, { w, gris: true, centro: true, bold: true })),
  ];
  for (const it of f.asistencia) {
    filasV.push([
      celda(ITEMS_ASISTENCIA[it.item], { w: wV[0] }),
      ...FRECUENCIA.map(([v], i) => celda([p(it.v === v ? 'X' : '', { bold: true, align: AlignmentType.CENTER })], { w: wV[i + 1], vcentro: true })),
      celda(it.desc, { w: wV[4] }),
    ]);
  }
  out.push(tabla(filasV, wV, 2));

  // VI. Conducta
  out.push(seccion('VI.', 'NOTA DE CONDUCTA'));
  const wC = pct([18.4, 81.6]);
  out.push(tabla([
    [celda('Nota obtenida', { w: wC[0], gris: true, centro: true, bold: true }), celda('Descripción', { w: wC[1], gris: true, centro: true, bold: true })],
    [celda([p(f.conducta, { bold: true, align: AlignmentType.CENTER })], { w: wC[0], vcentro: true }), celda(f.conductaDesc, { w: wC[1] })],
  ], wC, 1));

  // VII. Barreras y apoyos
  out.push(seccion('VII.', 'BARRERAS Y APOYOS EDUCATIVOS'));
  out.push(etiqueta('Barrera educativa que enfrenta el estudiante', '(describir)', 0));
  out.push(caja(f.barrera, mm(8)));
  out.push(etiqueta('Apoyo educativo que requiere el estudiante', '(describir)', mm(0.6)));
  out.push(caja(f.apoyo, mm(8)));

  // VIII. Recomendaciones
  out.push(seccion('VIII.', 'RECOMENDACIONES PARA EL NUEVO GRADO'));
  out.push(caja(f.recomendaciones, mm(8)));

  if (f.firma) {
    out.push(p('', { before: 600 }));
    out.push(pt('______________________________________'));
    out.push(pt('Firma del docente / tutor(a)'));
    if (f.docente) out.push(pt(f.docente));
  }
  return out;
}

// Solo el logo del Minedu en la parte superior de cada página, como en el formato oficial.
function encabezado(f) {
  if (!f.encabezado) return undefined;
  const px = (v) => (v / 25.4) * 96; // milímetros a píxeles (96 por pulgada)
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

async function crearDocx(fichas) {
  const doc = new Document({
    creator: 'MK Docente Studio — Muchik Media | Apps',
    title: 'Fichas de trayectoria educativa',
    styles: { default: { document: { run: { font: 'Arial', size: 22 } } } },
    sections: fichas.map((f) => ({
      properties: {
        page: {
          size: { width: PAGINA.ancho, height: PAGINA.alto },
          margin: {
            top: mm(f.encabezado ? MEDIDAS.sup : MEDIDAS.supSinLogo),
            bottom: mm(MEDIDAS.inf),
            left: mm(MEDIDAS.izq),
            right: mm(MEDIDAS.der),
            header: mm(MEDIDAS.logoArriba),
            footer: mm(6),
          },
        },
      },
      headers: encabezado(f),
      children: contenidoFicha(f),
    })),
  });
  return Packer.toBuffer(doc);
}

module.exports = { crearDocx };
