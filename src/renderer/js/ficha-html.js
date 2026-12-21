// Dibuja la ficha (Anexo N.° 3) en HTML: se usa para la vista previa
// editable y para generar el PDF.
import { FRECUENCIA, SITUACION } from './curriculo.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const txt = (s) => esc(s).replace(/\n/g, '<br>');

// Medidas tomadas del Anexo N.° 3 oficial: Arial 11 pt para títulos y textos,
// 9 pt en las tablas, celdas de encabezado en gris (#F2F2F2) y líneas finas.
export const MARGEN = { sup: 23, supSinLogo: 13, der: 15, inf: 12, izq: 20, logoArriba: 9, logoAlto: 11 };

export const FICHA_CSS = `
.ficha{width:210mm;min-height:297mm;padding:${MARGEN.logoArriba}mm ${MARGEN.der}mm ${MARGEN.inf}mm ${MARGEN.izq}mm;box-sizing:border-box;background:#fff;color:#000;
  font-family:Arial,"Liberation Sans",Helvetica,sans-serif;font-size:11pt;line-height:1.18;text-align:left}
.ficha.sin-logo{padding-top:${MARGEN.supSinLogo}mm}
.ficha *{box-sizing:border-box}
.f-logo{height:${MARGEN.logoAlto}mm;margin:0 0 ${MARGEN.sup - MARGEN.logoArriba - MARGEN.logoAlto}mm}
.f-logo img{display:block;height:100%;width:auto}
.f-tit{text-align:center;font-weight:bold;line-height:1.18;margin:0 0 5mm}
.f-intro{margin:0;text-align:justify}
.f-sec{font-weight:bold;margin:4mm 0 2.2mm;padding-left:6.4mm;break-after:avoid}
.f-sec.junto{margin-top:.8mm}
.f-sec span{display:inline-block;width:12.7mm}
.f-sub{padding-left:6.4mm;margin:0 0 .6mm;break-after:avoid}
.f-t{width:100%;border-collapse:collapse;table-layout:fixed;font-size:9pt;line-height:1.18}
.f-t td,.f-t th{border:.5pt solid #000;padding:1.3pt 5pt 1.9pt;vertical-align:top;word-wrap:break-word}
.f-t th{font-weight:bold;text-align:center;background:#f2f2f2;vertical-align:middle}
.f-t td.lb{background:#f2f2f2;padding-left:7.2mm;text-indent:-3.6mm}
.f-t td.lb .vi{display:inline-block;width:3.6mm;text-indent:0}
.f-t tr{break-inside:avoid}
.f-lbl{margin:3.5mm 0 0;break-after:avoid}
.f-lbl.pri{margin-top:0}
.f-lbl.pegado{margin-top:.6mm}
.f-box{border:.5pt solid #000;min-height:11mm;padding:1.2mm 2mm;font-size:10pt;line-height:1.22;break-inside:avoid}
.f-box.bajo{min-height:8mm}
.op{display:flex;gap:2.5pt;align-items:flex-start}
.bx{display:inline-block;width:8pt;height:8pt;border:.6pt solid #000;font-size:7pt;line-height:7.1pt;text-align:center;font-weight:bold;flex:none;margin-top:.8pt}
.mk{text-align:center;font-weight:bold;vertical-align:middle!important;font-size:11pt}
.nota{font-weight:bold}
.f-extra{margin-top:3pt}
.f-firma{margin-top:30pt;width:62mm;text-align:center;font-size:9pt;break-inside:avoid}
.f-firma .ln{border-top:.5pt solid #000;margin-bottom:3pt}
`;

// En el PDF el logo va en el margen superior de cada página (como en el formato
// oficial), así que la hoja se imprime sin el logo dentro del texto.
const printCSS = (logo) => `@page{size:A4;margin:${logo ? MARGEN.sup : MARGEN.supSinLogo}mm ${MARGEN.der}mm ${MARGEN.inf}mm ${MARGEN.izq}mm}
html,body{margin:0;padding:0;background:#fff}
.ficha,.ficha.sin-logo{width:auto;min-height:0;padding:0;page-break-after:always}.ficha:last-child{page-break-after:auto}`;

const ITEMS_FAMILIA = {
  participa: 'La familia participa de las actividades del aula/ la escuela <i>(marque sólo una)</i>',
  comunicacion: 'Existe una comunicación fluida entre el docente y la familia <i>(marque sólo una)</i>',
  situacion: 'La situación familiar ha afectado el desenvolvimiento del estudiante en la escuela <i>(marque sólo una)</i>',
  apoyo: 'La familia brinda apoyo específico al estudiante en relación a su aprendizaje y su comportamiento <i>(marque sólo una)</i>',
};
const ITEMS_ASISTENCIA = {
  asistencia: 'El estudiante asiste a la escuela regularmente.',
  puntualidad: 'El estudiante llega a la escuela puntualmente.',
  justifica: 'Cuando el estudiante falta o llega tarde justifica su tardanza o inasistencias.',
};

// ed(campo, contenido) -> bloque editable en la vista previa
function fabrica(editable) {
  const ed = (campo, valor, clase = '') =>
    editable
      ? `<div class="ed ${clase}" data-campo="${campo}" contenteditable="true" spellcheck="true">${txt(valor)}</div>`
      : `<div class="${clase}">${txt(valor)}</div>`;
  const bx = (on, set) =>
    `<span class="bx${editable ? ' clic' : ''}"${editable && set ? ` data-set="${set}"` : ''}>${on ? 'X' : ''}</span>`;
  return { ed, bx };
}

export function fichaHTML(f, { editable = false, pdf = false } = {}) {
  const { ed, bx } = fabrica(editable);
  const op = (on, etiqueta, set) =>
    `<div class="op${editable ? ' clic' : ''}"${editable ? ` data-set="${set}"` : ''}>${bx(on)}<span>${etiqueta}</span></div>`;
  const lb = (texto) => `<td class="lb"><span class="vi">•</span>${texto}</td>`;

  const famFilas = f.familia.map((it) => {
    const opciones = it.item === 'situacion'
      ? SITUACION.map((o) => ({ v: o.v, l: o.l }))
      : FRECUENCIA.map((o) => ({ v: o.v, l: o.v === 'C' ? 'Casi Nunca' : o.l }));
    return `<tr><td>${ITEMS_FAMILIA[it.item]}</td>${opciones
      .map((o) => `<td>${op(it.v === o.v, esc(o.l), `${it.item}:${o.v}`)}</td>`)
      .join('')}<td>${ed('obs_' + it.item, it.obs)}</td></tr>`;
  }).join('');

  const areas = f.areas.map((a) => {
    const nota = editable
      ? `<span class="nota chip-nota clic" data-logro="${a.id}" title="Clic para cambiar la calificación">${esc(a.nota || '—')}</span>`
      : a.nota ? `<span class="nota">${esc(a.nota)}</span>` : '';
    const sep = a.nota && (a.texto || editable) ? ' – ' : '';
    const extra = a.extra ? `<div class="f-extra">${ed('lectoraDesc', a.extra)}</div>` : '';
    return `<tr><td>${esc(a.nombre)}</td><td><div class="op-area">${nota}${sep}${ed('logro_' + a.id, a.texto, 'inl')}</div>${extra}</td></tr>`;
  }).join('');

  const asis = f.asistencia.map((it) => `<tr><td>${ITEMS_ASISTENCIA[it.item]}</td>${FRECUENCIA
    .map((o) => `<td class="mk${editable ? ' clic' : ''}"${editable ? ` data-set="${it.item}:${o.v}"` : ''}>${it.v === o.v ? 'X' : ''}</td>`)
    .join('')}<td>${ed(it.item + 'Desc', it.desc)}</td></tr>`).join('');

  const conducta = editable
    ? `<input class="nota-in" data-conducta value="${esc(f.conducta)}" placeholder="—" maxlength="3">`
    : `<span class="nota">${esc(f.conducta)}</span>`;

  // Solo el logo del Minedu, como en el formato oficial. En el PDF lo dibuja el
  // margen superior de cada página (ver main.js), por eso aquí no va.
  const logo = f.encabezado && !pdf
    ? `<div class="f-logo"><img src="img/logo-minedu.jpg" alt="Ministerio de Educación"></div>`
    : '';

  const firma = f.firma
    ? `<div class="f-firma"><div class="ln"></div><div>Firma del docente / tutor(a)</div>${f.docente ? `<div>${esc(f.docente)}</div>` : ''}</div>`
    : '';

  return `<section class="ficha${f.encabezado ? '' : ' sin-logo'}" data-id="${esc(f.id)}">
${logo}
<div class="f-tit">ANEXO N° 3<br>FICHA DE TRAYECTORIA EDUCATIVA DEL ESTUDIANTE<br>AÑO ${esc(f.anio)}</div>
<p class="f-intro">La presente ficha consigna información sobre tu estudiante respecto de su trayectoria en el año anterior.</p>
<div class="f-sec junto"><span>I.</span>DATOS GENERALES</div>
<table class="f-t"><colgroup><col style="width:42.6%"><col></colgroup>
<tr>${lb('NOMBRES Y APELLIDOS:')}<td><b>${esc(f.nombre)}</b></td></tr>
<tr>${lb('EDAD:')}<td>${ed('edad', f.edad)}</td></tr>
<tr>${lb('GRADO CURSADO:')}<td>${esc(f.grado)}</td></tr>
<tr>${lb('NÚMERO DE HERMANOS Y LUGAR QUE OCUPA:')}<td>${ed('hermanos', f.hermanos)}</td></tr>
${f.mostrarContacto ? `<tr>${lb('CONTACTO DEL PADRE, MADRE O APODERADO:')}<td>${ed('contacto', f.contacto)}</td></tr>` : ''}
</table>
<div class="f-sec"><span>II.</span>ESTUDIANTE Y FAMILIA</div>
<table class="f-t"><colgroup><col style="width:23%"><col style="width:18%"><col style="width:21%"><col style="width:17%"><col></colgroup>
<thead><tr><th>ÍTEMS</th><th colspan="3">Alternativas</th><th>Observaciones</th></tr></thead>
<tr><td>El estudiante vive con <i>(marque una o más alternativas)</i></td>
<td>${op(f.viveCon.madre, 'Madre', 'viveCon:madre')}</td><td>${op(f.viveCon.padre, 'Padre', 'viveCon:padre')}</td><td>${op(f.viveCon.otro, 'Otro familiar o cuidador', 'viveCon:otro')}</td>
<td>${ed('obs_viveCon', f.obsViveCon)}</td></tr>
${famFilas}
</table>
<div class="f-sec"><span>III.</span>ESTUDIANTE</div>
<div class="f-lbl pri">Fortalezas, cualidades o intereses destacados durante el año escolar</div>
<div class="f-box">${ed('fortalezas', f.fortalezas)}</div>
<div class="f-lbl">Debilidades, limitaciones, o necesidades (emocionales, físicas u otras) identificadas en el estudiante</div>
<div class="f-box">${ed('debilidades', f.debilidades)}</div>
<div class="f-lbl">Descripción de la relación del estudiante con sus compañeros en el aula, los recreos, y otras actividades.</div>
<div class="f-box">${ed('relacion', f.relacion)}</div>
<div class="f-sec"><span>IV.</span>ESTUDIANTE Y APRENDIZAJE</div>
<div class="f-sub">Avance del estudiante en sus aprendizajes</div>
<table class="f-t"><colgroup><col style="width:30.7%"><col></colgroup>
<thead><tr><th>Áreas</th><th>Calificación y descripción de los logros obtenidos</th></tr></thead>
${areas}
<tr><td>Otras</td><td>${ed('otras', f.otras)}${f.otrasExtra ? `<div class="f-extra">${ed('lectoraDesc', f.otrasExtra)}</div>` : ''}</td></tr>
</table>
<div class="f-sec"><span>V.</span>REPORTE DE ASISTENCIA Y PUNTUALIDAD</div>
<table class="f-t"><colgroup><col style="width:27%"><col style="width:12.9%"><col style="width:20.1%"><col style="width:15%"><col></colgroup>
<thead><tr><th rowspan="2">ÍTEMS</th><th colspan="3">Alternativas</th><th rowspan="2">Describa brevemente</th></tr>
<tr><th>Siempre</th><th>Ocasionalmente</th><th>Casi Nunca</th></tr></thead>
${asis}
</table>
<div class="f-sec"><span>VI.</span>NOTA DE CONDUCTA</div>
<table class="f-t"><colgroup><col style="width:18.4%"><col></colgroup>
<thead><tr><th>Nota obtenida</th><th>Descripción</th></tr></thead>
<tr><td class="mk">${conducta}</td><td>${ed('conductaDesc', f.conductaDesc)}</td></tr>
</table>
<div class="f-sec"><span>VII.</span>BARRERAS Y APOYOS EDUCATIVOS</div>
<div class="f-lbl pri">Barrera educativa que enfrenta el estudiante <i>(describir)</i></div>
<div class="f-box bajo">${ed('barrera', f.barrera)}</div>
<div class="f-lbl pegado">Apoyo educativo que requiere el estudiante <i>(describir)</i></div>
<div class="f-box bajo">${ed('apoyo', f.apoyo)}</div>
<div class="f-sec"><span>VIII.</span>RECOMENDACIONES PARA EL NUEVO GRADO</div>
<div class="f-box bajo">${ed('recomendaciones', f.recomendaciones)}</div>
${firma}
</section>`;
}

// El <meta name="mk-logo"> le dice al proceso principal que dibuje el logo en el
// margen superior de cada página.
export function documentoPDF(fichas) {
  const logo = fichas.some((f) => f.encabezado);
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Fichas de trayectoria</title>
${logo ? '<meta name="mk-logo" content="1">\n' : ''}<style>${FICHA_CSS}${printCSS(logo)}.op-area .inl{display:inline}</style></head><body>
${fichas.map((f) => fichaHTML(f, { pdf: true })).join('\n')}
</body></html>`;
}
