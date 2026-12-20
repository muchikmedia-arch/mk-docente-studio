// Dibuja la ficha (Anexo N.° 3) en HTML: se usa para la vista previa
// editable y para generar el PDF.
import { FRECUENCIA, SITUACION } from './curriculo.js';

const esc = (s) => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const textoIE = (ie) => {
  const t = String(ie || '').trim();
  if (!t) return '';
  return /^(i\.?\s?e\.?|instituci|colegio|escuela|cetpro|pronoei|cei\b|ceba|c\.?e\.?b\.?a)/i.test(t) ? t : 'I.E. ' + t;
};
const txt = (s) => esc(s).replace(/\n/g, '<br>');

export const FICHA_CSS = `
.ficha{width:210mm;min-height:297mm;padding:13mm 15mm 13mm 17mm;box-sizing:border-box;background:#fff;color:#000;
  font-family:Arial,"Liberation Sans",Helvetica,sans-serif;font-size:9.5pt;line-height:1.28;text-align:left}
.ficha *{box-sizing:border-box}
.f-enc{display:flex;justify-content:space-between;gap:12pt;font-size:7.5pt;color:#444;border-bottom:.6pt solid #888;padding-bottom:3pt;margin-bottom:8pt}
.f-tit{text-align:center;font-weight:bold;font-size:10.5pt;margin:2pt 0 8pt;line-height:1.4}
.f-intro{margin:0 0 4pt}
.f-sec{font-size:10pt;font-weight:bold;margin:9pt 0 4pt;break-after:avoid}
.f-sec span{display:inline-block;min-width:22pt}
.f-t{width:100%;border-collapse:collapse;table-layout:fixed}
.f-t td,.f-t th{border:.75pt solid #000;padding:2.6pt 4pt;vertical-align:top;word-wrap:break-word}
.f-t th{font-weight:bold;text-align:center;background:#eee;vertical-align:middle}
.f-t tr{break-inside:avoid}
.f-t .it{font-size:9pt}
.f-t .it i{font-size:8.5pt}
.f-lbl{margin:6pt 0 2pt;break-after:avoid}
.f-box{border:.75pt solid #000;min-height:30pt;padding:4pt 5pt;break-inside:avoid}
.op{display:flex;gap:3pt;align-items:flex-start;font-size:8.5pt}
.f-t th.sm{font-size:8pt}
.bx{display:inline-block;width:9.5pt;height:9.5pt;border:.75pt solid #000;font-size:8pt;line-height:8.5pt;text-align:center;font-weight:bold;flex:none;margin-top:.5pt}
.mk{text-align:center;font-weight:bold;vertical-align:middle!important;font-size:10.5pt}
.nota{font-weight:bold}
.f-extra{margin-top:3pt}
.f-firma{margin-top:34pt;width:62mm;text-align:center;font-size:9pt;break-inside:avoid}
.f-firma .ln{border-top:.75pt solid #000;margin-bottom:3pt}
`;

const PRINT_CSS = `@page{size:A4;margin:12mm 14mm 12mm 16mm}html,body{margin:0;padding:0;background:#fff}
.ficha{width:auto;min-height:0;padding:0;page-break-after:always}.ficha:last-child{page-break-after:auto}`;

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

export function fichaHTML(f, { editable = false } = {}) {
  const { ed, bx } = fabrica(editable);
  const op = (on, etiqueta, set) =>
    `<div class="op${editable ? ' clic' : ''}"${editable ? ` data-set="${set}"` : ''}>${bx(on)}<span>${etiqueta}</span></div>`;

  const famFilas = f.familia.map((it) => {
    const opciones = it.item === 'situacion'
      ? SITUACION.map((o) => ({ v: o.v, l: o.l }))
      : FRECUENCIA.map((o) => ({ v: o.v, l: o.v === 'C' ? 'Casi Nunca' : o.l }));
    return `<tr><td class="it">${ITEMS_FAMILIA[it.item]}</td>${opciones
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

  const asis = f.asistencia.map((it) => `<tr><td class="it">${ITEMS_ASISTENCIA[it.item]}</td>${FRECUENCIA
    .map((o) => `<td class="mk${editable ? ' clic' : ''}"${editable ? ` data-set="${it.item}:${o.v}"` : ''}>${it.v === o.v ? 'X' : ''}</td>`)
    .join('')}<td>${ed(it.item + 'Desc', it.desc)}</td></tr>`).join('');

  const conducta = editable
    ? `<input class="nota-in" data-conducta value="${esc(f.conducta)}" placeholder="—" maxlength="3">`
    : `<span class="nota">${esc(f.conducta)}</span>`;

  const enc = f.encabezado
    ? `<div class="f-enc"><span>Anexo N.° 3 – R.M. N.° 751-2026-MINEDU</span><span>${esc(textoIE(f.ie))}</span></div>`
    : '';

  const firma = f.firma
    ? `<div class="f-firma"><div class="ln"></div><div>Firma del docente / tutor(a)</div>${f.docente ? `<div>${esc(f.docente)}</div>` : ''}</div>`
    : '';

  return `<section class="ficha" data-id="${esc(f.id)}">
${enc}
<div class="f-tit">ANEXO N° 3<br>FICHA DE TRAYECTORIA EDUCATIVA DEL ESTUDIANTE<br>AÑO ${esc(f.anio)}</div>
<p class="f-intro">La presente ficha consigna información sobre tu estudiante respecto de su trayectoria en el año anterior.</p>
<div class="f-sec"><span>I.</span>DATOS GENERALES</div>
<table class="f-t"><colgroup><col style="width:42%"><col></colgroup>
<tr><td>• NOMBRES Y APELLIDOS:</td><td><b>${esc(f.nombre)}</b></td></tr>
<tr><td>• EDAD:</td><td>${ed('edad', f.edad)}</td></tr>
<tr><td>• GRADO CURSADO:</td><td>${esc(f.grado)}</td></tr>
<tr><td>• NÚMERO DE HERMANOS Y LUGAR QUE OCUPA:</td><td>${ed('hermanos', f.hermanos)}</td></tr>
${f.mostrarContacto ? `<tr><td>• CONTACTO DEL PADRE, MADRE O APODERADO:</td><td>${ed('contacto', f.contacto)}</td></tr>` : ''}
</table>
<div class="f-sec"><span>II.</span>ESTUDIANTE Y FAMILIA</div>
<table class="f-t"><colgroup><col style="width:24%"><col style="width:17%"><col style="width:18%"><col style="width:17%"><col></colgroup>
<thead><tr><th>ÍTEMS</th><th colspan="3">Alternativas</th><th>Observaciones</th></tr></thead>
<tr><td class="it">El estudiante vive con <i>(marque una o más alternativas)</i></td>
<td>${op(f.viveCon.madre, 'Madre', 'viveCon:madre')}</td><td>${op(f.viveCon.padre, 'Padre', 'viveCon:padre')}</td><td>${op(f.viveCon.otro, 'Otro familiar o cuidador', 'viveCon:otro')}</td>
<td>${ed('obs_viveCon', f.obsViveCon)}</td></tr>
${famFilas}
</table>
<div class="f-sec"><span>III.</span>ESTUDIANTE</div>
<div class="f-lbl">Fortalezas, cualidades o intereses destacados durante el año escolar</div>
<div class="f-box">${ed('fortalezas', f.fortalezas)}</div>
<div class="f-lbl">Debilidades, limitaciones, o necesidades (emocionales, físicas u otras) identificadas en el estudiante</div>
<div class="f-box">${ed('debilidades', f.debilidades)}</div>
<div class="f-lbl">Descripción de la relación del estudiante con sus compañeros en el aula, los recreos, y otras actividades.</div>
<div class="f-box">${ed('relacion', f.relacion)}</div>
<div class="f-sec"><span>IV.</span>ESTUDIANTE Y APRENDIZAJE</div>
<div class="f-lbl" style="margin-top:0">Avance del estudiante en sus aprendizajes</div>
<table class="f-t"><colgroup><col style="width:27%"><col></colgroup>
<thead><tr><th>Áreas</th><th>Calificación y descripción de los logros obtenidos</th></tr></thead>
${areas}
<tr><td>Otras</td><td>${ed('otras', f.otras)}${f.otrasExtra ? `<div class="f-extra">${ed('lectoraDesc', f.otrasExtra)}</div>` : ''}</td></tr>
</table>
<div class="f-sec"><span>V.</span>REPORTE DE ASISTENCIA Y PUNTUALIDAD</div>
<table class="f-t"><colgroup><col style="width:27%"><col style="width:11%"><col style="width:17%"><col style="width:12%"><col></colgroup>
<thead><tr><th rowspan="2">ÍTEMS</th><th colspan="3">Alternativas</th><th rowspan="2">Describa brevemente</th></tr>
<tr><th class="sm">Siempre</th><th class="sm">Ocasionalmente</th><th class="sm">Casi Nunca</th></tr></thead>
${asis}
</table>
<div class="f-sec"><span>VI.</span>NOTA DE CONDUCTA</div>
<table class="f-t"><colgroup><col style="width:22%"><col></colgroup>
<thead><tr><th>Nota obtenida</th><th>Descripción</th></tr></thead>
<tr><td class="mk">${conducta}</td><td>${ed('conductaDesc', f.conductaDesc)}</td></tr>
</table>
<div class="f-sec"><span>VII.</span>BARRERAS Y APOYOS EDUCATIVOS</div>
<div class="f-lbl" style="margin-top:0">Barrera educativa que enfrenta el estudiante <i>(describir)</i></div>
<div class="f-box">${ed('barrera', f.barrera)}</div>
<div class="f-lbl">Apoyo educativo que requiere el estudiante <i>(describir)</i></div>
<div class="f-box">${ed('apoyo', f.apoyo)}</div>
<div class="f-sec"><span>VIII.</span>RECOMENDACIONES PARA EL NUEVO GRADO</div>
<div class="f-box">${ed('recomendaciones', f.recomendaciones)}</div>
${firma}
</section>`;
}

export function documentoPDF(fichas) {
  return `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Fichas de trayectoria</title>
<style>${FICHA_CSS}${PRINT_CSS}.op-area .inl{display:inline}</style></head><body>
${fichas.map((f) => fichaHTML(f)).join('\n')}
</body></html>`;
}
