// Lectura de listas de estudiantes desde distintas fuentes:
// texto pegado, Excel / CSV, Word, nómina del SIAGIE (Excel o PDF).

const norm = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const limpiaEsp = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();

// ---------------------------------------------------------------- Nombres femeninos frecuentes que no terminan en "a"
const FEM = new Set(('isabel raquel ruth rut carmen pilar rocio luz ines belen abigail esther nicole nicol ivonne lizbeth lisbeth ' +
  'yamilet mercedes dolores beatriz flor maribel marisol sol noemi zoe chloe naomi allison alison ashley britney jaqueline ' +
  'jacqueline jackeline madeleine karen kimberly kimberlyn nayeli yuliet elizabeth lucero rosmery rosario consuelo milagros nieves ' +
  'socorro arely areli itzel evelyn gladys doris edith judith liz mabel miriam mirian nelly shirley sharon mia abril angie ' +
  'annie joselyn yoselin jhoselyn jazmin jasmin yasmin saray sarai leidy lady heidy celeste dulce marleny mariluz gisel ' +
  'giselle brigitte emily kelly nancy rosy yudith ingrid astrid lucy nathaly nataly lizeth margot sheyla sheila madeley ' +
  'yeni yeny yuli jenny yessenia jhenifer jennifer genesis estrella anyeli anyely danae ximena dayan nayely aracely araceli ' +
  'marilyn yamileth yanet janet janeth lisset liset maryori mayeli zully ruby keyli kely nely marycielo cielo amparo ' +
  'luzmila yesica jessica mariel nohely noely rachel raquel valery valerie haydee haydeé deysi daisy maily nicolle ' +
  'xiomara ines inés')
  .split(/\s+/));
const MASC_A = new Set('luca joshua bautista nicola garcia elias josue jesus tobias matias andres lucas'.split(' '));
const MASC = new Set(('juan jose luis carlos jorge miguel pedro jesus manuel victor angel david daniel diego josue jhon john ' +
  'jhonatan jonathan alexander alex anthony brayan bryan kevin cristian christian edwin elvis franco thiago santiago mateo ' +
  'sebastian samuel gabriel fernando ricardo roberto renzo rodrigo marco marcos mario hugo oscar cesar raul ruben jair ' +
  'piero dylan liam gael adrian alonso ivan joel abel noe benjamin rafael william wilmer wilson yordi yordy jean frank ' +
  'erick eric deyvis deivis junior alexis axel aaron enrique eduardo felix julio pablo paul percy segundo teodoro walter ' +
  'javier alberto antonio francisco alfredo arturo hector ernesto gustavo guillermo armando alvaro andre andy jhair jhan ' +
  'jefferson jhonny johan josep jeremy leonardo luciano maximo nicolas omar orlando ronald rolando santos saul simon ' +
  'emilio emanuel ezequiel isaac jacob joaquin leandro lionel mauricio misael moises nestor rene ruben teo valentino')
  .split(/\s+/));

// Nombres frecuentes que terminan en "a" (sirven para saber si la lista empieza por el nombre)
const COMUNES_F = new Set(('maria ana rosa juana lucia sofia valentina camila fernanda andrea daniela gabriela alejandra ' +
  'patricia angela diana karla carla paola luciana mariana victoria antonella isabella emma olivia renata adriana ' +
  'veronica monica sandra elena teresa martha marta julia gloria norma silvia susana sonia cristina claudia vanessa ' +
  'jimena ximena nicole fiorella melany melanie kiara keyla brenda cinthia cynthia jessica yesenia milagros flor luz ' +
  'yeni sharon zoe abigail mia nayeli dayana estefany estefania stefany kelly rocio maribel marisol esther ruth carmen')
  .split(/\s+/));

export function adivinarSexo(nombres) {
  const toks = norm(nombres).split(/[\s,]+/).filter(Boolean);
  if (!toks.length) return '';
  const p = toks[0].replace(/[^a-zñ]/g, '');
  if (!p) return '';
  if (FEM.has(p)) return 'F';
  if (MASC.has(p) || MASC_A.has(p)) return 'M';
  if (p.endsWith('a')) return 'F';
  if (/(o|os|el|an|on|in|or|er|ar|ez|es|is|us|y|k|t|d)$/.test(p)) return 'M';
  return '';
}
function esNombreConocido(tok) {
  const p = norm(tok).split(' ')[0].replace(/[^a-zñ]/g, '');
  return FEM.has(p) || MASC.has(p) || COMUNES_F.has(p);
}

// ---------------------------------------------------------------- Separar apellidos y nombres
const PARTICULAS = new Set(['de', 'del', 'la', 'las', 'los', 'y', 'san', 'santa', 'da', 'di', 'van', 'von', 'mc']);
function agrupar(tokens) {
  const g = [];
  let buf = [];
  for (const t of tokens) {
    buf.push(t);
    if (!PARTICULAS.has(norm(t))) { g.push(buf.join(' ')); buf = []; }
  }
  if (buf.length) g.push(buf.join(' '));
  return g;
}
const esMayus = (t) => t === t.toUpperCase() && /[A-ZÁÉÍÓÚÑÜ]/.test(t);

export function separarNombre(full, orden = 'auto') {
  const s = limpiaEsp(full).replace(/\s*,\s*/g, ', ');
  if (!s) return { apellidos: '', nombres: '' };
  if (s.includes(',')) {
    const i = s.indexOf(',');
    return { apellidos: s.slice(0, i).trim(), nombres: s.slice(i + 1).replace(/,/g, ' ').trim() };
  }
  const toks = s.split(' ');
  const g = agrupar(toks);
  if (g.length < 2) return { apellidos: '', nombres: s };
  // "PUMA CONDORI Yeni Maribel": cambio de MAYÚSCULAS a Nombre Propio
  if (orden === 'auto') {
    const flags = g.map(esMayus);
    const corte = flags.findIndex((f) => !f);
    if (corte > 0 && flags.slice(corte).every((f) => !f)) {
      return { apellidos: g.slice(0, corte).join(' '), nombres: g.slice(corte).join(' ') };
    }
    const iCorte = flags.findIndex((f) => f);
    if (iCorte > 0 && flags.slice(iCorte).every((f) => f) && flags.slice(0, iCorte).every((f) => !f)) {
      return { nombres: g.slice(0, iCorte).join(' '), apellidos: g.slice(iCorte).join(' ') };
    }
  }
  let nombresPrimero = orden === 'nombres';
  if (orden === 'auto') nombresPrimero = esNombreConocido(g[0]) && !esNombreConocido(g[g.length - 1]);
  if (g.length === 2) {
    return nombresPrimero ? { nombres: g[0], apellidos: g[1] } : { apellidos: g[0], nombres: g[1] };
  }
  if (nombresPrimero) return { nombres: g.slice(0, -2).join(' '), apellidos: g.slice(-2).join(' ') };
  return { apellidos: g.slice(0, 2).join(' '), nombres: g.slice(2).join(' ') };
}

// ---------------------------------------------------------------- Validaciones
const PALABRAS_NO_NOMBRE = /^(n|no|nro|numero|apellidos?|nombres?|estudiantes?|alumnos?|total|grado|seccion|nivel|docente|tutor|institucion|ie|i\.e|ugel|dre|codigo|dni|sexo|edad|fecha|lista|nomina|matricula|reporte|pagina|anexo|ficha|hombres|mujeres|varones)$/;
export function pareceNombre(s) {
  const t = limpiaEsp(s);
  if (t.length < 4 || t.length > 90) return false;
  if (/\d/.test(t)) return false;
  if (!/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ'´`.,\-\s]+$/.test(t)) return false;
  const words = t.split(/[\s,]+/).filter(Boolean);
  if (words.length < 2) return false;
  const n = norm(t);
  if (/(apellido|nombre|estudiante|alumno|total|seccion|institucion|educativa|docente|grado|nivel|matricula|nomina|ministerio|direccion|reporte|pagina|fecha)/.test(n)) return false;
  if (words.every((w) => PALABRAS_NO_NOMBRE.test(norm(w)))) return false;
  return true;
}

// Quita numeración, DNI, códigos, edad al final, etc.
export function limpiarLinea(linea) {
  let s = String(linea ?? '').replace(/\u00a0/g, ' ');
  s = s.replace(/^\s*(n[°º.o]?\s*)?\d{1,3}\s*[.)\-–:]?\s+/i, ''); // 1. / 01) / 1 - / N° 1
  s = s.replace(/^\s*[•\-–*·]\s*/, '');
  s = s.replace(/\b\d{6,}\b/g, ' '); // DNI y códigos
  return limpiaEsp(s);
}

function edadDesdeFecha(txt) {
  const s = String(txt ?? '').trim();
  if (!s) return '';
  let d = null;
  let m = s.match(/^(\d{1,2})[/\-.](\d{1,2})[/\-.](\d{2,4})/);
  if (m) {
    let y = Number(m[3]);
    if (y < 100) y += y > 50 ? 1900 : 2000;
    d = new Date(y, Number(m[2]) - 1, Number(m[1]));
  } else if ((m = s.match(/^(\d{4})[/\-.](\d{1,2})[/\-.](\d{1,2})/))) {
    d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  } else if (/^\d{5}(\.\d+)?$/.test(s)) {
    // número de serie de Excel
    d = new Date(Math.round((Number(s) - 25569) * 86400 * 1000));
  }
  if (!d || isNaN(d)) return '';
  const hoy = new Date();
  let e = hoy.getFullYear() - d.getFullYear();
  const md = hoy.getMonth() - d.getMonth();
  if (md < 0 || (md === 0 && hoy.getDate() < d.getDate())) e--;
  return e >= 0 && e < 30 ? String(e) : '';
}

function normalizaSexo(v, columna) {
  const n = norm(v);
  if (!n) return '';
  if (/^(mujer|femenino|fem|f)$/.test(n)) return 'F';
  if (/^(hombre|masculino|masc|varon|h|v)$/.test(n)) return 'M';
  if (n === 'm') {
    const vals = new Set(columna.map(norm));
    if (vals.has('h') || vals.has('hombre') || vals.has('v')) return 'F'; // H / M  => M = Mujer
    return 'M'; // M / F  => M = Masculino
  }
  return '';
}

// ---------------------------------------------------------------- Tablas
export const TIPOS_COLUMNA = [
  { v: 'ignorar', l: '— No usar —' },
  { v: 'completo', l: 'Apellidos y nombres' },
  { v: 'apellidos', l: 'Apellidos' },
  { v: 'paterno', l: 'Apellido paterno' },
  { v: 'materno', l: 'Apellido materno' },
  { v: 'nombres', l: 'Nombres' },
  { v: 'sexo', l: 'Sexo' },
  { v: 'fnac', l: 'Fecha de nacimiento' },
  { v: 'edad', l: 'Edad' },
  { v: 'hermanos', l: 'N.° de hermanos' },
  { v: 'lugar', l: 'Lugar que ocupa' },
  { v: 'apoderado', l: 'Padre, madre o apoderado' },
  { v: 'celular', l: 'Celular' },
];

function tipoPorEncabezado(h) {
  const n = norm(h).replace(/[.:°º]/g, ' ').replace(/\s+/g, ' ').trim();
  if (!n) return null;
  if (/(apellidos?\s*(y|,)\s*nombres?|nombres?\s*(y|,)\s*apellidos?|nombre completo|estudiante|alumno|alumna)/.test(n)) return 'completo';
  if (/(ap(ellido)?\s*pat|paterno)/.test(n)) return 'paterno';
  if (/(ap(ellido)?\s*mat|materno)/.test(n)) return 'materno';
  if (/^apellidos?$/.test(n)) return 'apellidos';
  if (/^(pre)?nombres?$|^nombre\b/.test(n)) return 'nombres';
  if (/(sexo|genero)/.test(n)) return 'sexo';
  if (/(nac)/.test(n)) return 'fnac';
  if (/^edad/.test(n)) return 'edad';
  if (/hermanos/.test(n)) return 'hermanos';
  if (/lugar/.test(n)) return 'lugar';
  if (/(celular|telefono|^tel\b|movil|whatsapp)/.test(n)) return 'celular';
  if (/(apoderado|padre|madre|tutor legal)/.test(n) && !/(dni|documento|celular|telefono)/.test(n)) return 'apoderado';
  if (/(dni|documento|codigo|cod |^n$|^no$|^nro|numero|orden|estado|direccion|correo)/.test(n)) return 'ignorar';
  return null;
}

// Detecta fila de encabezados y el tipo de cada columna
export function analizarTabla(rowsIn) {
  const rows = rowsIn.map((r) => (Array.isArray(r) ? r : [r]).map((c) => limpiaEsp(c)));
  const ancho = Math.max(0, ...rows.map((r) => r.length));
  let header = -1;
  let mejor = 0;
  for (let i = 0; i < Math.min(rows.length, 25); i++) {
    const tipos = rows[i].map(tipoPorEncabezado).filter((t) => t && t !== 'ignorar');
    const tieneNombre = tipos.some((t) => ['completo', 'apellidos', 'paterno', 'nombres'].includes(t));
    if (tieneNombre && tipos.length > mejor) { mejor = tipos.length; header = i; }
  }
  const mapping = new Array(ancho).fill('ignorar');
  let data;
  if (header >= 0) {
    rows[header].forEach((h, i) => { mapping[i] = tipoPorEncabezado(h) || 'ignorar'; });
    data = rows.slice(header + 1);
    // "Apellidos y nombres" con apellidos/nombres separados: preferir separados
    if (mapping.includes('completo') && (mapping.includes('nombres') && (mapping.includes('paterno') || mapping.includes('apellidos')))) {
      mapping.forEach((t, i) => { if (t === 'completo') mapping[i] = 'ignorar'; });
    }
  } else {
    data = rows;
    // Sin encabezados: la columna con más textos tipo nombre
    let best = -1; let bestN = 0;
    for (let c = 0; c < ancho; c++) {
      const n = data.filter((r) => pareceNombre(limpiarLinea(r[c]))).length;
      if (n > bestN) { bestN = n; best = c; }
    }
    if (best >= 0) mapping[best] = 'completo';
    for (let c = 0; c < ancho; c++) {
      if (c === best) continue;
      const vals = data.map((r) => norm(r[c])).filter(Boolean);
      if (!vals.length) continue;
      if (vals.every((v) => /^(h|m|f|v|hombre|mujer|masculino|femenino)$/.test(v))) mapping[c] = 'sexo';
      else if (vals.every((v) => /^\d{1,2}[/\-.]\d{1,2}[/\-.]\d{2,4}$/.test(v))) mapping[c] = 'fnac';
      else if (vals.every((v) => /^\d{1,2}$/.test(v) && Number(v) >= 2 && Number(v) <= 25) && !mapping.includes('edad')) mapping[c] = 'edad';
    }
  }
  return { rows: data, mapping, header: header >= 0 ? rows[header] : null, ancho };
}

export function construirEstudiantes(rows, mapping, opciones = {}) {
  const orden = opciones.orden || 'auto';
  const col = (t) => mapping.indexOf(t);
  const cSexo = col('sexo');
  const colSexo = cSexo >= 0 ? rows.map((r) => r[cSexo]) : [];
  const out = [];
  for (const r of rows) {
    const get = (t) => { const i = col(t); return i >= 0 ? limpiaEsp(r[i]) : ''; };
    let apellidos = '';
    let nombres = '';
    if (col('paterno') >= 0 || col('materno') >= 0 || col('apellidos') >= 0) {
      apellidos = limpiaEsp([get('apellidos'), get('paterno'), get('materno')].filter(Boolean).join(' '));
      nombres = get('nombres');
      if (!nombres && col('completo') >= 0) nombres = get('completo');
    } else if (col('completo') >= 0) {
      const s = separarNombre(limpiarLinea(get('completo')), orden);
      apellidos = s.apellidos; nombres = s.nombres;
    } else if (col('nombres') >= 0) {
      const s = separarNombre(limpiarLinea(get('nombres')), orden);
      apellidos = s.apellidos; nombres = s.nombres;
    }
    const full = limpiaEsp(`${apellidos} ${nombres}`);
    if (!pareceNombre(full)) continue;
    const sexo = normalizaSexo(get('sexo'), colSexo) || adivinarSexo(nombres || full);
    let edad = get('edad').replace(/[^\d]/g, '');
    if (!edad && col('fnac') >= 0) edad = edadDesdeFecha(get('fnac'));
    out.push({
      apellidos, nombres, sexo, edad,
      hermanos: get('hermanos').replace(/[^\d]/g, ''),
      lugar: get('lugar').replace(/[^\d]/g, ''),
      apoderado: get('apoderado'),
      celular: get('celular').replace(/[^\d +]/g, '').trim(),
      sexoAdivinado: !get('sexo'),
    });
  }
  return out;
}

// ---------------------------------------------------------------- Texto pegado
export function filasDesdeTexto(texto) {
  const lineas = String(texto ?? '').replace(/\r/g, '').split('\n').filter((l) => l.trim());
  const conTab = lineas.filter((l) => l.includes('\t')).length;
  if (conTab >= Math.max(1, lineas.length * 0.5)) return lineas.map((l) => l.split('\t'));
  const conPyc = lineas.filter((l) => l.split(';').length >= 2).length;
  if (conPyc >= Math.max(2, lineas.length * 0.7)) return lineas.map((l) => l.split(';'));
  return lineas.map((l) => [l]);
}

// ---------------------------------------------------------------- Word (HTML de mammoth)
export function filasDesdeHtml(html) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const tablas = [...doc.querySelectorAll('table')];
  if (tablas.length) {
    // Juntar todas las tablas con más filas tipo nombre
    let filas = [];
    for (const t of tablas) {
      const rows = [...t.querySelectorAll('tr')].map((tr) => [...tr.querySelectorAll('td,th')].map((td) => td.textContent));
      const nNombres = rows.filter((r) => r.some((c) => pareceNombre(limpiarLinea(c)))).length;
      if (nNombres >= 2) filas = filas.concat(rows);
    }
    if (filas.length) return filas;
  }
  return [...doc.querySelectorAll('p, li')].map((p) => [p.textContent]).filter((r) => r[0].trim());
}

// Resultado final de cualquier fuente -> analizar
export function analizarFuente(fuente) {
  if (fuente.tipo === 'texto') return analizarTabla(filasDesdeTexto(fuente.texto));
  if (fuente.tipo === 'html') return analizarTabla(filasDesdeHtml(fuente.html));
  if (fuente.tipo === 'tabla') return analizarTabla(fuente.filas);
  return { rows: [], mapping: [], header: null, ancho: 0 };
}
