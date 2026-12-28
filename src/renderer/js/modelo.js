// Modelo de documento común para el Informe pedagógico y el Resumen del aula.
// El mismo modelo se dibuja en pantalla y en PDF (aquí, como HTML) y en Word
// (src/main/docx-modelo.js), así los tres salen iguales.
//
// modelo = { logo: bool, bloques: [...] }
//   { t: 'titulo', lineas: [texto...] }
//   { t: 'p', r: runs, align: 'j'|'c'|'l', antes, despues, sangria }     (mm)
//   { t: 'vineta', r: runs }          (keep: true = no separarlo de lo que sigue)
//   { t: 'h', texto }            título de sección (negrita)
//   { t: 'h2', texto }           subtítulo (negrita)
//   { t: 'tabla', anchos: [%], cab: n.° filas de encabezado, bandas: bool, chico: bool (letra 6.5 pt), filas: [[celda...]] }
//        celda = runs | texto | { r|texto, b, i, c (centrado), span, gris, fondo: 'RRGGBB', color: 'RRGGBB' }
//   { t: 'caja', r: runs, alto: mm }
//   { t: 'firmas', nombres: [runs...], antes: mm }   líneas de firma sin bordes
//   { t: 'salto' }
// runs = [{ x: texto, b: negrita, i: cursiva, color: 'RRGGBB' }]
import { MARGEN } from './ficha-html.js';

export const R = (x, op = {}) => ({ x: String(x ?? ''), ...op });
export const B = (x) => R(x, { b: true });
export const It = (x) => R(x, { i: true });
export const marca = (on) => (on ? '(X)' : '( )');

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

export function aRuns(c) {
  if (c == null) return [];
  if (Array.isArray(c)) return c;
  if (typeof c === 'object') {
    if (c.r) return c.r;
    if (c.x != null) return [c];
    if (c.texto != null) return [R(c.texto, { b: c.b, i: c.i })];
    return [];
  }
  return [R(c)];
}

function runsHTML(runs) {
  return aRuns(runs).map((r) => {
    let t = esc(r.x).replace(/\n/g, '<br>');
    if (r.b) t = `<b>${t}</b>`;
    if (r.i) t = `<i>${t}</i>`;
    if (r.color && /^[0-9a-f]{6}$/i.test(r.color)) t = `<span style="color:#${r.color}">${t}</span>`;
    return t;
  }).join('');
}

export const MODELO_CSS = `
.mk-doc{width:210mm;min-height:297mm;padding:${MARGEN.logoArriba}mm ${MARGEN.der}mm ${MARGEN.inf}mm ${MARGEN.izq}mm;box-sizing:border-box;background:#fff;color:#000;
  font-family:Arial,"Liberation Sans",Helvetica,sans-serif;font-size:10pt;line-height:1.22;text-align:left}
.mk-doc.sin-logo{padding-top:${MARGEN.supSinLogo}mm}
.mk-doc *{box-sizing:border-box}
.d-logo{height:${MARGEN.logoAlto}mm;margin:0 0 ${MARGEN.sup - MARGEN.logoArriba - MARGEN.logoAlto}mm}
.d-logo img{display:block;height:100%;width:auto}
.d-tit{text-align:center;font-weight:bold;font-size:11pt;line-height:1.2;margin:0 0 1.5mm}
.d-p{margin:0 0 1.6mm;text-align:justify}
.d-p.c{text-align:center}.d-p.l{text-align:left}
.d-vin{position:relative;margin:0 0 1.6mm 6.4mm;padding-left:6.3mm;text-align:justify}
.d-vin::before{content:'•';position:absolute;left:0;top:0}
.d-h{font-weight:bold;margin:3.6mm 0 1.6mm;break-after:avoid}
.d-h2{font-weight:bold;margin:2.6mm 0 1.2mm;break-after:avoid}
.d-t{width:100%;border-collapse:collapse;table-layout:fixed;margin:0 0 2.6mm}
.d-t td{border:.5pt solid #bfbfbf;padding:1.1mm 1.8mm 1.3mm;vertical-align:top;word-wrap:break-word;text-align:left}
.d-t tr.g td{background:#f2f2f2}
.d-t td.c{text-align:center;vertical-align:middle}
.d-t tr{break-inside:avoid}
.d-caja{border:.75pt solid #000;padding:2mm 2.5mm;margin:0 0 2.6mm;break-inside:avoid;text-align:justify;white-space:normal}
.d-salto{break-after:page;height:0}
.d-t.chico td{padding:.35mm .15mm;font-size:6.5pt;line-height:1.15;text-align:center;vertical-align:middle}
.d-t.chico td:first-child,.d-t.chico td.l{text-align:left;padding-left:1mm}
.d-t.chico td{font-size:7pt}
.d-f{width:100%;border-collapse:collapse;table-layout:fixed;break-inside:avoid}
.d-f td{text-align:center;vertical-align:top;padding:0 5mm;font-size:9pt;line-height:1.25}
.d-f .ln{border-top:.75pt solid #000;margin-bottom:1mm}
.d-p.k,.d-vin.k{break-after:avoid}
`;

// En el PDF el logo lo dibuja el margen de cada página (main.js), como en la ficha.
const printCSS = (logo) => `@page{size:A4;margin:${logo ? MARGEN.sup : MARGEN.supSinLogo}mm ${MARGEN.der}mm ${MARGEN.inf}mm ${MARGEN.izq}mm}
html,body{margin:0;padding:0;background:#fff}
.mk-doc,.mk-doc.sin-logo{width:auto;min-height:0;padding:0;page-break-after:always}.mk-doc:last-child{page-break-after:auto}`;

function celdaHTML(c, ancho, gris) {
  const o = c && typeof c === 'object' && !Array.isArray(c) ? c : {};
  const cls = [o.c ? 'c' : '', o.izq ? 'l' : ''].filter(Boolean).join(' ');
  const runs = aRuns(c).map((r) => ({ ...r, b: r.b || o.b, i: r.i || o.i, color: r.color || o.color }));
  const hex = (v) => (typeof v === 'string' && /^[0-9a-f]{6}$/i.test(v) ? `#${v}` : '');
  const fondo = hex(o.fondo) || (o.gris || gris ? '#f2f2f2' : '');
  return `<td${cls ? ` class="${cls}"` : ''}${o.span > 1 ? ` colspan="${o.span}"` : ''}${fondo ? ` style="background:${fondo}"` : ''}>${runsHTML(runs) || '&nbsp;'}</td>`;
}

function tablaHTML(b) {
  const cab = b.cab || 0;
  const filas = b.filas.map((f, i) => {
    const banda = b.bandas && i >= cab && (i - cab) % 2 === 0;
    return `<tr${banda ? ' class="g"' : ''}>${f.map((c) => celdaHTML(c)).join('')}</tr>`;
  });
  return `<table class="d-t${b.chico ? ' chico' : ''}"><colgroup>${b.anchos.map((w) => `<col style="width:${w}%">`).join('')}</colgroup>`
    + (cab ? `<thead>${filas.slice(0, cab).join('')}</thead>` : '')
    + `<tbody>${filas.slice(cab).join('')}</tbody></table>`;
}

export function modeloHTML(m, { pdf = false } = {}) {
  const partes = m.bloques.map((b) => {
    switch (b.t) {
      case 'titulo': return `<div class="d-tit">${b.lineas.map(esc).join('<br>')}</div>`;
      case 'p': {
        const st = [b.antes != null ? `margin-top:${b.antes}mm` : '', b.despues != null ? `margin-bottom:${b.despues}mm` : '', b.sangria ? `margin-left:${b.sangria}mm` : ''].filter(Boolean).join(';');
        return `<p class="d-p ${b.align || ''}${b.keep ? ' k' : ''}"${st ? ` style="${st}"` : ''}>${runsHTML(b.r)}</p>`;
      }
      case 'vineta': return `<p class="d-vin${b.keep ? ' k' : ''}">${runsHTML(b.r)}</p>`;
      case 'h': return `<div class="d-h">${esc(b.texto)}</div>`;
      case 'h2': return `<div class="d-h2">${esc(b.texto)}</div>`;
      case 'tabla': return tablaHTML(b);
      case 'caja': return `<div class="d-caja" style="min-height:${b.alto || 14}mm">${runsHTML(b.r) || '&nbsp;'}</div>`;
      case 'salto': return '<div class="d-salto"></div>';
      case 'firmas': return `<table class="d-f" style="margin-top:${b.antes ?? 16}mm"><tr>${b.nombres.map((n) => (n ? `<td><div class="ln"></div>${runsHTML(n)}</td>` : '<td></td>')).join('')}</tr></table>`;
      default: return '';
    }
  });
  const logo = m.logo && !pdf ? `<div class="d-logo"><img src="img/logo-minedu.jpg" alt="Ministerio de Educación"></div>` : '';
  return `<section class="mk-doc${m.logo ? '' : ' sin-logo'}">${logo}${partes.join('\n')}</section>`;
}

export function documentoModelo(modelos, titulo = 'Documento') {
  const logo = modelos.some((m) => m.logo);
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(titulo)}</title>
${logo ? '<meta name="mk-logo" content="1">\n' : ''}<style>${MODELO_CSS}${printCSS(logo)}</style></head><body>
${modelos.map((m) => modeloHTML(m, { pdf: true })).join('\n')}
</body></html>`;
}
