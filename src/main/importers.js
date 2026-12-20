'use strict';
// Lee archivos con listas de estudiantes y devuelve filas/HTML para que la
// interfaz detecte las columnas. Todo se procesa en la PC, sin internet.
const fs = require('fs');
const path = require('path');
const { pathToFileURL } = require('url');

function desempaquetado(p) {
  return p.replace(/app\.asar([\\/])/, 'app.asar.unpacked$1');
}

async function leerExcel(ruta) {
  const XLSX = require('xlsx');
  const wb = XLSX.read(fs.readFileSync(ruta), { type: 'buffer', cellDates: true, dateNF: 'dd/mm/yyyy', raw: false });
  const hojas = wb.SheetNames.map((nombre) => {
    const ws = wb.Sheets[nombre];
    const filas = XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '', blankrows: false, dateNF: 'dd/mm/yyyy' });
    return { nombre, filas: filas.map((f) => f.map((c) => (c == null ? '' : String(c)))) };
  }).filter((h) => h.filas.length);
  return { tipo: 'tabla', hojas, filas: hojas[0] ? hojas[0].filas : [] };
}

async function leerWord(ruta) {
  const mammoth = require('mammoth');
  const r = await mammoth.convertToHtml({ path: ruta });
  return { tipo: 'html', html: r.value };
}

async function leerPdf(ruta) {
  const modulo = desempaquetado(require.resolve('pdfjs-dist/legacy/build/pdf.mjs'));
  const pdfjs = await import(pathToFileURL(modulo).href);
  const worker = desempaquetado(require.resolve('pdfjs-dist/legacy/build/pdf.worker.mjs'));
  pdfjs.GlobalWorkerOptions.workerSrc = pathToFileURL(worker).href;
  const data = new Uint8Array(fs.readFileSync(ruta));
  const tarea = pdfjs.getDocument({ data, isEvalSupported: false, disableFontFace: true, useSystemFonts: false, verbosity: 0 });
  const doc = await tarea.promise;
  const filas = [];
  for (let p = 1; p <= doc.numPages; p++) {
    const page = await doc.getPage(p);
    const tc = await page.getTextContent();
    const items = tc.items
      .filter((it) => it.str && it.str.trim())
      .map((it) => ({ s: it.str, x: it.transform[4], y: it.transform[5], w: it.width || 0, h: Math.abs(it.transform[3]) || 8 }));
    // agrupar por línea (misma altura)
    items.sort((a, b) => b.y - a.y || a.x - b.x);
    const lineas = [];
    for (const it of items) {
      const l = lineas.find((ln) => Math.abs(ln.y - it.y) <= Math.max(2, it.h * 0.35));
      if (l) l.items.push(it); else lineas.push({ y: it.y, items: [it] });
    }
    lineas.sort((a, b) => b.y - a.y);
    let previa = null;
    for (const ln of lineas) {
      ln.items.sort((a, b) => a.x - b.x);
      const celdas = [];
      let actual = null;
      for (const it of ln.items) {
        const hueco = actual ? it.x - actual.x2 : 0;
        if (actual && hueco > Math.max(10, it.h * 1.2)) { celdas.push(actual); actual = null; }
        if (!actual) actual = { x: it.x, x2: it.x + it.w, t: it.s };
        else { actual.t += (hueco > 0.5 && !actual.t.endsWith(' ') ? ' ' : '') + it.s; actual.x2 = it.x + it.w; }
      }
      if (actual) celdas.push(actual);
      const h = ln.items[0].h;
      // Texto que continúa en la línea de abajo (celda de tabla que se partió en dos líneas)
      const esContinuacion = previa && celdas.length < previa.celdas.length && previa.y - ln.y < h * 1.9 &&
        celdas.every((c) => !/\d/.test(c.t) && previa.celdas.some((pc) => c.x >= pc.x - 4 && c.x <= pc.x2 + 4));
      if (esContinuacion) {
        for (const c of celdas) {
          const pc = previa.celdas.find((q) => c.x >= q.x - 4 && c.x <= q.x2 + 4);
          pc.t = `${pc.t} ${c.t}`.trim();
        }
        previa.y = ln.y;
        continue;
      }
      previa = { y: ln.y, celdas };
      filas.push(previa);
    }
    page.cleanup();
  }
  try { await tarea.destroy(); } catch { /* ok */ }
  return { tipo: 'tabla', filas: filas.map((f) => f.celdas.map((c) => c.t.trim())) };
}

async function leerTexto(ruta) {
  let buf = fs.readFileSync(ruta);
  let txt = buf.toString('utf8');
  if (txt.includes('\uFFFD')) txt = buf.toString('latin1');
  if (/\.csv$/i.test(ruta)) {
    const XLSX = require('xlsx');
    const wb = XLSX.read(txt, { type: 'string', raw: false });
    const ws = wb.Sheets[wb.SheetNames[0]];
    return { tipo: 'tabla', filas: XLSX.utils.sheet_to_json(ws, { header: 1, raw: false, defval: '', blankrows: false }) };
  }
  return { tipo: 'texto', texto: txt };
}

async function leerArchivoLista(ruta) {
  const ext = path.extname(ruta).toLowerCase();
  if (['.xlsx', '.xlsm', '.xls', '.ods', '.xlsb'].includes(ext)) {
    // Algunos sistemas exportan HTML con extensión .xls: SheetJS también lo lee.
    return leerExcel(ruta);
  }
  if (ext === '.docx') return leerWord(ruta);
  if (ext === '.doc') throw new Error('Este archivo es de Word antiguo (.doc). Ábrelo en Word y guárdalo como .docx, o copia la lista y usa “Pegar lista”.');
  if (ext === '.pdf') return leerPdf(ruta);
  if (['.csv', '.txt', '.tsv'].includes(ext)) return leerTexto(ruta);
  if (['.html', '.htm'].includes(ext)) return { tipo: 'html', html: fs.readFileSync(ruta, 'utf8') };
  throw new Error('Formato no reconocido. Usa Excel, Word, PDF o texto.');
}

module.exports = { leerArchivoLista };
