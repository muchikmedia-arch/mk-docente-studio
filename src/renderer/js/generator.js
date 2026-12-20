// Redacción automática de la ficha a partir de las respuestas de cada estudiante.
import {
  NIVELES, AREAS, AREAS_NIVEL, competencias, TPL_LOGRO, LOGRO_LABEL, LOGRO_NUM,
  RASGOS, NECESIDADES, BARRERAS, FORT_GENERICA, FORT_AREAS_AD, FORT_AREAS_A, FORT_AREAS_AD_MUCHAS,
  FORT_AREAS_ALGUNAS, DEB_AREAS_C, DEB_AREAS_C_MUCHAS, DEB_AREAS_B, DEB_AREAS_B_MUCHAS, DEB_NINGUNA, RELACION_TXT, RECO_GENERAL,
  ASISTENCIA_TXT, CONDUCTA_TXT, SITUACION, LECTORA,
} from './curriculo.js';

// ---------------------------------------------------------------- utilidades
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
export function pick(arr, key) {
  if (!arr || !arr.length) return '';
  return arr[hash(key) % arr.length];
}
export const cap = (s) => (s ? s.charAt(0).toUpperCase() + s.slice(1) : s);
export function genero(txt, sexo) {
  return String(txt).replace(/\{([^{}|]*)\|([^{}|]*)\}/g, (_, m, f) => (sexo === 'F' ? f : m));
}
export function joinY(list) {
  const l = list.filter(Boolean);
  if (l.length <= 1) return l.join('');
  const last = l[l.length - 1];
  const conj = /^(i|hi)[^aeou]/i.test(last) && !/^hie/i.test(last) ? ' e ' : ' y ';
  return l.slice(0, -1).join(', ') + conj + last;
}
// Une frases; si alguna ya lleva "y", separa con punto y coma para que se lea mejor
export function joinClausulas(list) {
  const l = list.filter(Boolean);
  if (l.length <= 1) return l.join('');
  if (l.some((x) => / y | e /.test(x))) return l.join('; ');
  return joinY(l);
}
const k = (est, campo, extra = '') => `${est.id}|${campo}|${(est.var && est.var[campo]) || 0}|${extra}`;

export function nuevoEstudiante(datos = {}) {
  return {
    id: datos.id || Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4),
    apellidos: '', nombres: '', sexo: '', edad: '', hermanos: '', lugar: '',
    viveCon: { madre: false, padre: false, otro: false },
    participa: '', comunicacion: '', situacion: '', apoyo: '',
    obs: {},
    logros: {},
    asistencia: '', puntualidad: '', justifica: '',
    conducta: '',
    relacion: '',
    rasgos: [], necesidades: [], barreras: [],
    // Opcionales: la norma los pide, pero el Anexo 3 no tiene espacio para ellos
    lectora: '', apoderado: '', celular: '', faltas: '', tardanzas: '',
    manual: {}, var: {},
    ...datos,
  };
}

export function nuevaAula(datos = {}) {
  const nivel = datos.nivel || 'primaria';
  return {
    id: 'aula-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    version: 1,
    nivel,
    grado: datos.grado || (nivel === 'inicial' ? '5' : '1'),
    seccion: '',
    anio: String(new Date().getFullYear()),
    ie: '',
    docente: '',
    areas: AREAS_NIVEL[nivel].filter(([, on]) => on).map(([id]) => id),
    // R.M. N.° 751-2026-MINEDU, num. 6.1.3: nota de conducta de 0 a 20
    conductaEscala: 'numerica',
    formatoNombre: 'nombres',
    firma: false,
    encabezado: true,
    estudiantes: [],
    creado: new Date().toISOString(),
    modificado: new Date().toISOString(),
    ...datos,
  };
}

export function ciclo(aula) {
  return NIVELES[aula.nivel].ciclo(Number(aula.grado));
}
export function areasDeAula(aula) {
  const orden = AREAS_NIVEL[aula.nivel].map(([id]) => id);
  return orden.filter((id) => aula.areas.includes(id));
}
export function nombreArea(id) {
  return AREAS[id]?.nombre || id;
}
export function nombreAreaCorto(id) {
  return AREAS[id]?.corto || AREAS[id]?.nombre || id;
}

export function nombreCompleto(est, formato = 'nombres') {
  const ap = (est.apellidos || '').trim();
  const no = (est.nombres || '').trim();
  if (!ap) return no;
  if (!no) return ap;
  return formato === 'apellidos' ? `${ap}, ${no}` : `${no} ${ap}`;
}
export function nombreLista(est) {
  return nombreCompleto(est, 'apellidos');
}

function ordinal(n) {
  const m = { 1: '1.er', 2: '2.°', 3: '3.er', 4: '4.°', 5: '5.°', 6: '6.°', 7: '7.°', 8: '8.°', 9: '9.°', 10: '10.°' };
  return m[n] || `${n}.°`;
}
// "Número de hermanos" = cuántos hermanos son en total, contando al estudiante.
// 1 (o 0) = hijo(a) único(a). "Lugar que ocupa" va de 1 al total.
export function errorHermanos(est) {
  const h = String(est.hermanos ?? '').trim();
  const l = String(est.lugar ?? '').trim();
  if (h === '' || l === '') {
    if (l !== '' && Number(l) < 1) return 'El lugar que ocupa empieza en 1 (el mayor).';
    return '';
  }
  const n = Math.max(1, Number(h));
  const ln = Number(l);
  if (ln < 1) return 'El lugar que ocupa empieza en 1 (el mayor).';
  if (ln > n) {
    return n === 1
      ? `Con 1 hermano en total (hijo único) solo puede ocupar el 1.er lugar, no el ${ordinal(ln)}.`
      : `Si son ${n} hermanos en total, no puede ocupar el ${ordinal(ln)} lugar. Revisa los dos números.`;
  }
  return '';
}

export function textoHermanos(est) {
  const h = String(est.hermanos ?? '').trim();
  const l = String(est.lugar ?? '').trim();
  if (h === '' && l === '') return '';
  const unico = est.sexo === 'F' ? 'Hija única' : 'Hijo único';
  if (h !== '' && Number(h) <= 1) return unico;
  const partes = [];
  if (h !== '') partes.push(`Son ${Number(h)} hermanos`);
  if (l !== '') partes.push(`ocupa el ${ordinal(Number(l))} lugar`);
  return cap(partes.join(' – '));
}

export function textoContacto(est) {
  const nom = String(est.apoderado ?? '').trim();
  const dig = String(est.celular ?? '').replace(/\D/g, '');
  const cel = dig.length === 9 ? `${dig.slice(0, 3)} ${dig.slice(3, 6)} ${dig.slice(6)}` : String(est.celular ?? '').trim();
  return [nom, cel].filter(Boolean).join(' – ');
}

export function textoLectora(est, aula) {
  const o = LECTORA.find((x) => x.v === est.lectora);
  if (!o) return '';
  return genero('Comprensión lectora: ' + (aula.nivel === 'inicial' ? o.ti : o.t), est.sexo);
}

// Logro promedio del estudiante (o el del perfil si no tiene notas)
export function logroGeneral(est, aula) {
  const vals = areasDeAula(aula).map((a) => est.logros[a]).filter((v) => LOGRO_NUM[v]);
  if (!vals.length) return '';
  const prom = vals.reduce((s, v) => s + LOGRO_NUM[v], 0) / vals.length;
  if (prom >= 3.5) return 'AD';
  if (prom >= 2.75) return 'A';
  if (prom >= 1.75) return 'B';
  return 'C';
}

function tagTexto(lista, id, nivel) {
  const t = lista.find((x) => x.id === id);
  if (!t) return '';
  return nivel === 'inicial' && t.ti ? t.ti : t.t;
}

// ---------------------------------------------------------------- textos por campo
export function textoLogro(est, aula, areaId) {
  const v = est.logros[areaId];
  if (!LOGRO_NUM[v]) return '';
  const comps = competencias(areaId, ciclo(aula));
  const comp = pick(comps, k(est, 'logro_' + areaId, 'c'));
  const tpl = pick(TPL_LOGRO[v], k(est, 'logro_' + areaId, 't'));
  let txt = tpl.replace('{C}', cap(comp)).replace('{c}', comp);
  if (aula.nivel === 'inicial') txt = txt.replace('para el grado', 'para su edad');
  return genero(txt, est.sexo);
}

function areasCon(est, aula, nivelLogro) {
  return areasDeAula(aula).filter((a) => est.logros[a] === nivelLogro).map(nombreAreaCorto);
}

export function textoFortalezas(est, aula) {
  const lg = logroGeneral(est, aula) || 'A';
  const clausulas = (est.rasgos || []).map((id) => tagTexto(RASGOS, id, aula.nivel)).filter(Boolean);
  const partes = [];
  if (clausulas.length) partes.push(cap(joinClausulas(clausulas)) + '.');
  else partes.push(pick(FORT_GENERICA[lg], k(est, 'fortalezas', 'g')));
  const ad = areasCon(est, aula, 'AD');
  const calificadas = areasDeAula(aula).filter((a) => LOGRO_NUM[est.logros[a]]);
  const buenasId = calificadas.filter((a) => ['AD', 'A'].includes(est.logros[a]));
  if (ad.length >= 4 && ad.length >= calificadas.length * 0.6) partes.push(pick(FORT_AREAS_AD_MUCHAS, k(est, 'fortalezas', 'adm')));
  else if (ad.length) partes.push(pick(FORT_AREAS_AD, k(est, 'fortalezas', 'ad')).replace('{areas}', joinY(ad.slice(0, 3))));
  else if (calificadas.length >= 2 && buenasId.length / calificadas.length >= 0.5 && buenasId.length < calificadas.length)
    partes.push(pick(FORT_AREAS_A, k(est, 'fortalezas', 'a')));
  else if (buenasId.length && buenasId.length < calificadas.length)
    partes.push(pick(FORT_AREAS_ALGUNAS, k(est, 'fortalezas', 'al')).replace('{areas}', joinY(buenasId.slice(0, 2).map(nombreAreaCorto))));
  return genero(partes.join(' '), est.sexo);
}

export function textoDebilidades(est, aula) {
  const clausulas = (est.necesidades || []).map((id) => tagTexto(NECESIDADES, id, aula.nivel)).filter(Boolean);
  const partes = [];
  if (clausulas.length) partes.push(cap(joinClausulas(clausulas)) + '.');
  const c = areasCon(est, aula, 'C');
  const b = areasCon(est, aula, 'B');
  const total = areasDeAula(aula).filter((a) => LOGRO_NUM[est.logros[a]]).length;
  if (c.length >= 4 && c.length >= total * 0.6) partes.push(pick(DEB_AREAS_C_MUCHAS, k(est, 'debilidades', 'cm')).replace('{areas}', joinY(c.slice(0, 2))));
  else if (c.length) partes.push(pick(DEB_AREAS_C, k(est, 'debilidades', 'c')).replace('{areas}', joinY(c.slice(0, 3))));
  if (b.length >= 4 && b.length >= total * 0.6) partes.push(pick(DEB_AREAS_B_MUCHAS, k(est, 'debilidades', 'bm')).replace('{areas}', joinY(b.slice(0, 2))));
  else if (b.length && (c.length + b.length) <= 6) partes.push(pick(DEB_AREAS_B, k(est, 'debilidades', 'b')).replace('{areas}', joinY(b.slice(0, 3))));
  if (!partes.length) partes.push(pick(DEB_NINGUNA, k(est, 'debilidades', 'n')));
  return genero(partes.join(' '), est.sexo);
}

export function textoRelacion(est) {
  const r = est.relacion || 'B';
  const partes = [pick(RELACION_TXT[r], k(est, 'relacion'))];
  if ((est.rasgos || []).includes('lider') && r !== 'D') partes.push('Muestra liderazgo en el grupo.');
  if ((est.necesidades || []).includes('timidez') && (r === 'MB' || r === 'B')) partes.push('Aunque es reservad{o|a}, mantiene un trato amable con todos.');
  return genero(partes.join(' '), est.sexo);
}

function barrerasDe(est) {
  const l = (est.barreras || []).filter((id) => BARRERAS.some((b) => b.id === id));
  return l.length ? l : ['ninguna'];
}

export function textoBarrera(est) {
  const l = barrerasDe(est);
  const lista = l.includes('ninguna') && l.length > 1 ? l.filter((x) => x !== 'ninguna') : l;
  return genero(lista.map((id) => BARRERAS.find((b) => b.id === id).b).join(' '), est.sexo);
}

export function textoApoyo(est, aula) {
  const l = barrerasDe(est);
  const lista = l.includes('ninguna') && l.length > 1 ? l.filter((x) => x !== 'ninguna') : l;
  const c = areasCon(est, aula, 'C');
  const partes = [];
  const soloNinguna = lista.length === 1 && lista[0] === 'ninguna';
  const ritmo = lista.includes('ritmo') && c.length;
  if (!soloNinguna) {
    partes.push(...lista.map((id) => (id === 'ritmo' && ritmo
      ? `Reforzamiento escolar en ${joinY(c.slice(0, 3))}, con actividades diferenciadas y retroalimentación constante.`
      : BARRERAS.find((b) => b.id === id).a)));
  }
  if (c.length && !ritmo) partes.push(`Reforzamiento escolar en ${joinY(c.slice(0, 3))}.`);
  if (soloNinguna && !c.length) partes.push(BARRERAS[0].a);
  return genero(partes.join(' '), est.sexo);
}

export function textoRecomendaciones(est, aula) {
  const lg = logroGeneral(est, aula) || 'A';
  const r = [pick(RECO_GENERAL[lg], k(est, 'recomendaciones', 'g'))];
  const c = areasCon(est, aula, 'C');
  const b = areasCon(est, aula, 'B');
  const reforzar = [...c, ...b].slice(0, 3);
  if (reforzar.length && lg !== 'C') r.push(`Reforzar las competencias de ${joinY(reforzar)}.`);
  else if (reforzar.length && lg === 'C') r.push(`Priorizar el reforzamiento en ${joinY(reforzar.slice(0, 2))}.`);
  for (const id of (est.necesidades || []).slice(0, 2)) {
    const n = NECESIDADES.find((x) => x.id === id);
    if (n?.r) r.push(n.r);
  }
  if (['LI', 'NL'].includes(est.lectora) && !(est.necesidades || []).includes('lectura'))
    r.push(aula.nivel === 'inicial'
      ? 'Fortalecer la escucha y comprensión de cuentos con lectura diaria en el aula y en casa.'
      : 'Fortalecer su comprensión lectora con La Hora de la Lectura y el Plan Lector.');
  if (est.apoyo === 'C' || est.participa === 'C' || est.comunicacion === 'C')
    r.push('Involucrar a la familia en su proceso de aprendizaje mediante reuniones periódicas.');
  else if (est.asistencia === 'C' || est.asistencia === 'O' || est.puntualidad === 'C')
    r.push('Hacer seguimiento a su asistencia y puntualidad en coordinación con la familia.');
  const rs = est.rasgos || [];
  if (rs.includes('lider')) r.push('Aprovechar su liderazgo asignándole responsabilidades en el aula.');
  else if (rs.includes('artistico') || rs.includes('deportista')) r.push('Potenciar sus habilidades artísticas y deportivas.');
  return genero(r.slice(0, 4).join(' '), est.sexo);
}

function numeroTexto(n, singular, plural) {
  return n === 1 ? `1 ${singular}` : `${n} ${plural}`;
}
export function textoAsistencia(est, item) {
  const v = est[item];
  const partes = [];
  if (v) partes.push(pick(ASISTENCIA_TXT[item][v], k(est, item)));
  const campo = item === 'asistencia' ? 'faltas' : item === 'puntualidad' ? 'tardanzas' : '';
  const crudo = campo ? String(est[campo] ?? '').trim() : '';
  if (crudo !== '' && Number.isFinite(Number(crudo))) {
    const n = Number(crudo);
    if (campo === 'faltas') partes.push(n === 0 ? 'No registró inasistencias en el año.' : `Registró ${numeroTexto(n, 'inasistencia', 'inasistencias')} en el año.`);
    else partes.push(n === 0 ? 'No registró tardanzas en el año.' : `Registró ${numeroTexto(n, 'tardanza', 'tardanzas')} en el año.`);
  }
  return partes.join(' ');
}

export function bandaConducta(valor, escala) {
  const v = String(valor ?? '').trim();
  if (!v) return '';
  if (escala === 'numerica' || /^\d+$/.test(v)) {
    const n = Number(v);
    if (!Number.isFinite(n)) return '';
    if (n >= 18) return 'AD';
    if (n >= 14) return 'A';
    if (n >= 11) return 'B';
    return 'C';
  }
  return LOGRO_NUM[v] ? v : '';
}
// Nota de conducta desaprobada (menor a 11): la descripción es obligatoria y el
// estudiante tiene matrícula condicional (R.M. N.° 751-2026-MINEDU, num. 6.1.1 a y 6.1.4).
export function conductaDesaprobada(est, aula) {
  const v = String(est.conducta ?? '').trim();
  if (!v) return false;
  if (/^\d+$/.test(v)) return Number(v) < 11;
  return aula.conductaEscala === 'literal' && v === 'C';
}
export function textoConducta(est, aula) {
  const b = bandaConducta(est.conducta, aula.conductaEscala);
  if (!b) return '';
  let t = pick(CONDUCTA_TXT[b], k(est, 'conducta'));
  if (conductaDesaprobada(est, aula) && /^\d+$/.test(String(est.conducta).trim()))
    t += ' Por tener la nota de conducta desaprobada, tiene matrícula condicional para el siguiente año.';
  return genero(t, est.sexo);
}

// Campos de texto editables: clave -> generador
export const CAMPOS_TEXTO = {
  fortalezas: (e, a) => textoFortalezas(e, a),
  debilidades: (e, a) => textoDebilidades(e, a),
  relacion: (e) => textoRelacion(e),
  barrera: (e) => textoBarrera(e),
  apoyo: (e, a) => textoApoyo(e, a),
  recomendaciones: (e, a) => textoRecomendaciones(e, a),
  asistenciaDesc: (e) => textoAsistencia(e, 'asistencia'),
  puntualidadDesc: (e) => textoAsistencia(e, 'puntualidad'),
  justificaDesc: (e) => textoAsistencia(e, 'justifica'),
  conductaDesc: (e, a) => textoConducta(e, a),
  lectoraDesc: (e, a) => textoLectora(e, a),
  contacto: (e) => textoContacto(e),
};

export function textoCampo(est, aula, campo) {
  if (est.manual && typeof est.manual[campo] === 'string') return est.manual[campo];
  if (campo.startsWith('logro_')) return textoLogro(est, aula, campo.slice(6));
  if (campo.startsWith('obs_')) return (est.obs && est.obs[campo.slice(4)]) || '';
  if (campo === 'edad') return est.edad !== '' && est.edad != null ? `${est.edad} años` : '';
  if (campo === 'hermanos') return textoHermanos(est);
  const g = CAMPOS_TEXTO[campo];
  return g ? g(est, aula) : '';
}

// ---------------------------------------------------------------- Ficha resuelta (para PDF y Word)
export function resolverFicha(est, aula) {
  const T = (c) => textoCampo(est, aula, c);
  const nivel = NIVELES[aula.nivel];
  return {
    id: est.id,
    anio: aula.anio,
    ie: aula.ie,
    docente: aula.docente,
    firma: !!aula.firma,
    encabezado: aula.encabezado !== false,
    nombre: nombreCompleto(est, aula.formatoNombre),
    nombreArchivo: nombreLista(est),
    edad: T('edad'),
    grado: nivel.gradoTexto(aula.grado, aula.seccion),
    hermanos: T('hermanos'),
    contacto: T('contacto'),
    mostrarContacto: (aula.estudiantes || []).some((e) => textoContacto(e)) || !!(est.manual && est.manual.contacto),
    viveCon: { ...est.viveCon },
    familia: [
      { item: 'participa', v: est.participa, obs: T('obs_participa') },
      { item: 'comunicacion', v: est.comunicacion, obs: T('obs_comunicacion') },
      { item: 'situacion', v: est.situacion, obs: T('obs_situacion') },
      { item: 'apoyo', v: est.apoyo, obs: T('obs_apoyo') },
    ],
    obsViveCon: T('obs_viveCon'),
    fortalezas: T('fortalezas'),
    debilidades: T('debilidades'),
    relacion: T('relacion'),
    areas: areasDeAula(aula).map((id) => ({
      id, nombre: nombreArea(id), nota: est.logros[id] || '', texto: T('logro_' + id),
      extra: id === 'COM' ? T('lectoraDesc') : '',
    })),
    otras: T('otras'),
    otrasExtra: areasDeAula(aula).includes('COM') ? '' : T('lectoraDesc'),
    asistencia: [
      { item: 'asistencia', v: est.asistencia, desc: T('asistenciaDesc') },
      { item: 'puntualidad', v: est.puntualidad, desc: T('puntualidadDesc') },
      { item: 'justifica', v: est.justifica, desc: T('justificaDesc') },
    ],
    conducta: String(est.conducta ?? ''),
    conductaDesc: T('conductaDesc'),
    barrera: T('barrera'),
    apoyo: T('apoyo'),
    recomendaciones: T('recomendaciones'),
  };
}

// Qué le falta a la ficha de un estudiante
export function pendientes(est, aula) {
  const f = [];
  const areas = areasDeAula(aula);
  if (!areas.some((a) => est.logros[a])) f.push('logros por área');
  else if (areas.some((a) => !est.logros[a])) f.push('algunas áreas sin nota');
  if (!est.viveCon.madre && !est.viveCon.padre && !est.viveCon.otro) f.push('con quién vive');
  if (!est.participa || !est.comunicacion || !est.situacion || !est.apoyo) f.push('datos de la familia');
  if (!est.asistencia || !est.puntualidad || !est.justifica) f.push('asistencia');
  if (!String(est.conducta ?? '').trim()) f.push('conducta');
  else if (conductaDesaprobada(est, aula) && !String(textoCampo(est, aula, 'conductaDesc')).trim())
    f.push('descripción de la conducta (obligatoria con nota desaprobada)');
  if (errorHermanos(est)) f.push('lugar que ocupa mayor que el número de hermanos');
  if (!est.sexo) f.push('sexo');
  return f;
}

export { LOGRO_LABEL, SITUACION };
