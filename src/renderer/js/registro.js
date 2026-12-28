// Registro de notas, conducta y asistencia; informe de progreso de las competencias.
// R.M. N.° 751-2026-MINEDU: num. 5.1.2 (desde el 2.° grado de EBR la calificación
// es vigesimal, de 0 a 20, acompañada de recomendaciones pedagógicas), 6.1.3 (nota
// de conducta de 0 a 20 por periodo y al final del año) y 6.1.4 (Informe de Progreso
// de las Competencias del Estudiante; conducta menor a 11 con descripción).
import * as C from './curriculo.js';
import { nombreCompleto, areasDeAula, ciclo, genero, pick } from './generator.js';
import * as CAL from './calendario.js';
import * as INC from './incidencias.js';
import { R, B, It } from './modelo.js';

export const ABREV = { MAT: 'MAT', COM: 'COM', PS: 'PS', CYT: 'CyT', ING: 'ING', ART: 'AyC', EF: 'EF', REL: 'REL', DPCC: 'DPCC', CCSS: 'CC.SS.', EPT: 'EPT', CAS: 'CAS', PSI: 'PSI' };
export const MAX_EVAL = 12;
export const ANUAL = 'A';

// Inicial y 1.er grado: escala literal (AD, A, B, C). Desde 2.° grado: vigesimal.
export function escala(aula) {
  if (aula.nivel === 'inicial') return 'literal';
  if (aula.nivel === 'primaria' && String(aula.grado) === '1') return 'literal';
  return 'vigesimal';
}
export const escalaConducta = (aula) => (aula.conductaEscala === 'literal' ? 'literal' : 'vigesimal');

export function valido(v, esc) {
  const s = String(v ?? '').trim().toUpperCase().replace(',', '.');
  if (!s) return '';
  if (esc === 'literal') return C.LOGRO_NUM[s] ? s : null;
  if (!/^\d{1,2}(\.\d)?$/.test(s)) return null;
  const n = Number(s);
  return n >= 0 && n <= 20 ? String(n) : null;
}
const redondeo = (x) => Math.round(Math.round(x * 1000) / 1000);
const NUM_LOGRO = { 4: 'AD', 3: 'A', 2: 'B', 1: 'C' };
export function promediar(valores, esc) {
  const v = valores.filter((x) => x !== '' && x != null);
  if (!v.length) return '';
  if (esc === 'literal') {
    const n = v.map((x) => C.LOGRO_NUM[x]).filter(Boolean);
    return n.length ? NUM_LOGRO[Math.min(4, Math.max(1, redondeo(n.reduce((a, b) => a + b, 0) / n.length)))] : '';
  }
  const n = v.map(Number).filter((x) => Number.isFinite(x));
  return n.length ? String(redondeo(n.reduce((a, b) => a + b, 0) / n.length)) : '';
}
export function banda(v, esc) {
  if (v === '' || v == null) return '';
  if (esc === 'literal') return { AD: 'alto', A: 'logrado', B: 'proceso', C: 'inicio' }[v] || '';
  const n = Number(v);
  if (!Number.isFinite(n)) return '';
  return n >= 18 ? 'alto' : n >= 14 ? 'logrado' : n >= 11 ? 'proceso' : 'inicio';
}

// ---------------------------------------------------------------- datos
export function periodos(aula) {
  return CAL.periodosAula(aula);
}
export function nombrePeriodo(aula, pid) {
  if (pid === ANUAL) return 'Final del año';
  const p = periodos(aula).find((x) => x.id === pid);
  return p ? p.nombre.charAt(0).toUpperCase() + p.nombre.slice(1) : pid;
}
export function evals(aula, pid, area, crear = true) {
  aula.registro = aula.registro && typeof aula.registro === 'object' ? aula.registro : { evals: {} };
  aula.registro.evals = aula.registro.evals || {};
  const porP = aula.registro.evals[pid] || (crear ? (aula.registro.evals[pid] = {}) : {});
  let l = porP[area];
  if (!Array.isArray(l) || !l.length) {
    l = [1, 2, 3].map((n) => ({ id: 'e' + n, nombre: `Ev. ${n}` }));
    if (crear) porP[area] = l;
  }
  return l;
}
export function regP(est, pid, crear = true) {
  if (!est.registro || typeof est.registro !== 'object') { if (!crear) return null; est.registro = {}; }
  if (!est.registro[pid]) { if (!crear) return null; est.registro[pid] = { n: {}, cond: '', fj: '', fi: '', tj: '', ti: '' }; }
  const r = est.registro[pid];
  r.n = r.n || {};
  return r;
}
export function regArea(est, pid, area, crear = true) {
  const r = regP(est, pid, crear);
  if (!r) return null;
  if (!r.n[area]) { if (!crear) return null; r.n[area] = { e: {} }; }
  r.n[area].e = r.n[area].e || {};
  return r.n[area];
}

export function promedioPeriodo(est, aula, pid, area) {
  const ra = regArea(est, pid, area, false);
  if (!ra) return '';
  const esc = escala(aula);
  return promediar(evals(aula, pid, area, false).map((ev) => valido(ra.e[ev.id], esc) || ''), esc);
}
export function notaPeriodo(est, aula, pid, area) {
  if (pid === ANUAL) return notaFinal(est, aula, area);
  const ra = regArea(est, pid, area, false);
  const esc = escala(aula);
  const f = ra ? valido(ra.f, esc) : '';
  return f || promedioPeriodo(est, aula, pid, area);
}
export function promedioFinal(est, aula, area) {
  const esc = escala(aula);
  const notas = periodos(aula).map((p) => notaPeriodo(est, aula, p.id, area)).filter(Boolean);
  if (!notas.length) return '';
  if (esc === 'literal') return notas[notas.length - 1]; // el nivel alcanzado al final
  return promediar(notas, esc);
}
export function notaFinal(est, aula, area) {
  const ra = regArea(est, ANUAL, area, false);
  const f = ra ? valido(ra.f, escala(aula)) : '';
  return f || promedioFinal(est, aula, area);
}

// Conducta y asistencia
export function conducta(est, aula, pid) {
  const esc = escalaConducta(aula);
  const r = regP(est, pid, false);
  const v = r ? valido(r.cond, esc) : '';
  if (v || pid !== ANUAL) return v || '';
  return promediar(periodos(aula).map((p) => conducta(est, aula, p.id)).filter(Boolean), esc);
}
export function conductaDesaprobada(v, aula) {
  if (v === '' || v == null) return false;
  return escalaConducta(aula) === 'literal' ? v === 'C' : Number(v) < 11;
}
const ent = (v) => (/^\d{1,3}$/.test(String(v ?? '').trim()) ? Number(v) : 0);
export function asistencia(est, aula, pid) {
  const campos = ['fj', 'fi', 'tj', 'ti'];
  if (pid !== ANUAL) {
    const r = regP(est, pid, false) || {};
    return Object.fromEntries(campos.map((k) => [k, String(r[k] ?? '').trim()]));
  }
  const tot = { fj: 0, fi: 0, tj: 0, ti: 0 };
  let alguno = false;
  for (const p of periodos(aula)) {
    const r = regP(est, p.id, false);
    if (!r) continue;
    for (const k of campos) if (String(r[k] ?? '').trim() !== '') { alguno = true; tot[k] += ent(r[k]); }
  }
  return alguno ? Object.fromEntries(campos.map((k) => [k, String(tot[k])])) : { fj: '', fi: '', tj: '', ti: '' };
}

// ---------------------------------------------------------------- textos
const REC = {
  alto: [
    'Logra con solvencia lo previsto en {area}. Se recomienda proponerle retos más complejos, por ejemplo cuando {comp}.',
    'Muestra un desempeño destacado en {area}. Se sugiere ampliar sus experiencias con actividades de indagación y reconocer su esfuerzo.',
    'Alcanza un nivel sobresaliente en {area}. Se recomienda que comparta sus estrategias con sus compañeros y asuma retos de profundización.',
  ],
  logrado: [
    'Alcanza lo previsto en {area}. Se recomienda seguir practicando con situaciones variadas, en especial cuando {comp}.',
    'Muestra un buen avance en {area}. Se sugiere explicar sus procedimientos y revisar sus errores para seguir mejorando.',
    'Logra lo esperado en {area}. Se recomienda mantener la práctica constante y asumir retos un poco más exigentes.',
  ],
  proceso: [
    'Está en proceso de lograr lo previsto en {area}. Necesita práctica guiada cuando {comp}; se sugiere acompañar en casa su trabajo diario.',
    'Avanza en {area}, pero aún tiene dificultades cuando {comp}. Se sugiere reforzar con actividades breves y constantes.',
    'Necesita consolidar lo aprendido en {area}. Se recomienda practicar con ejemplos sencillos y aumentar la dificultad poco a poco.',
  ],
  inicio: [
    'Requiere acompañamiento cercano en {area}, sobre todo cuando {comp}. Se recomienda un plan de refuerzo coordinado con la familia.',
    'Aún no logra lo previsto en {area}. Necesita apoyo individual y material concreto; se sugiere fijar en casa un horario de estudio.',
    'Presenta dificultades importantes en {area}. Se recomienda reforzar lo básico con apoyo personalizado y seguimiento semanal con la familia.',
  ],
};
const COND = {
  alto: 'Demuestra un comportamiento ejemplar: respeta las normas de convivencia, trata con respeto a sus compañeros y docentes, y cumple sus responsabilidades.',
  logrado: 'Respeta las normas de convivencia y se relaciona con respeto con sus compañeros. Se le anima a seguir asumiendo sus responsabilidades con autonomía.',
  proceso: 'Por lo general respeta las normas de convivencia, aunque en algunas ocasiones necesita que se le recuerden los acuerdos del aula. Se recomienda reforzar en casa el respeto a las normas.',
  inicio: 'Presenta dificultades para respetar las normas de convivencia del aula y de la institución educativa. Se recomienda el acompañamiento cercano de la familia y asumir compromisos concretos para mejorar su comportamiento.',
};
const clave = (est, pid, campo, v) => `${est.id}|${pid}|${campo}|${v || 0}`;

export function recAuto(est, aula, pid, area) {
  const esc = escala(aula);
  const nota = notaPeriodo(est, aula, pid, area);
  const b = banda(nota, esc);
  if (!b) return '';
  const r = est.registro?.[pid]?.n?.[area];
  const v = r?.v || 0;
  const comps = C.competencias(area, ciclo(aula));
  const comp = comps.length ? pick(comps, clave(est, pid, 'comp-' + area, v)) : 'realiza las actividades del área';
  const t = pick(REC[b], clave(est, pid, 'rec-' + area, v));
  return genero(t.replace('{area}', C.AREAS[area]?.nombre || area).replace('{comp}', comp), est.sexo);
}
export function recomendacion(est, aula, pid, area) {
  const r = est.registro?.[pid]?.n?.[area];
  return typeof r?.rec === 'string' ? r.rec : recAuto(est, aula, pid, area);
}
export function condAuto(est, aula, pid, incidencias = []) {
  const v = conducta(est, aula, pid);
  const esc = escalaConducta(aula);
  const b = banda(v, esc === 'literal' ? 'literal' : 'vigesimal');
  let rango = null;
  if (pid === ANUAL) { const ps = periodos(aula); if (ps.length) rango = { ini: ps[0].ini, fin: `${CAL.ANIO}-12-31` }; }
  else rango = periodos(aula).find((p) => p.id === pid);
  const extra = rango ? INC.textoPeriodo(incidencias, est, rango.ini, pid === ANUAL ? rango.fin : finConVacaciones(aula, rango), { anual: pid === ANUAL }) : '';
  if (!b) return extra;
  let t = COND[b];
  if (conductaDesaprobada(v, aula) && pid === ANUAL) t += ' Por tener la nota de conducta desaprobada, tiene matrícula condicional para el siguiente año.';
  return genero([t, extra].filter(Boolean).join(' '), est.sexo);
}
// Las incidencias de las vacaciones de medio año cuentan en el periodo que acaba de terminar
function finConVacaciones(aula, p) {
  const ps = periodos(aula);
  const sig = ps.find((x) => x.n === p.n + 1);
  return sig ? CAL.sumar(sig.ini, -1) : `${CAL.ANIO}-12-31`;
}
export function descConducta(est, aula, pid, incidencias) {
  const r = est.registro?.[pid];
  return typeof r?.condDesc === 'string' ? r.condDesc : condAuto(est, aula, pid, incidencias);
}

// Qué falta para el informe de progreso
export function falta(est, aula, pid) {
  const f = [];
  const sinNota = areasDeAula(aula).filter((a) => !notaPeriodo(est, aula, pid, a));
  if (sinNota.length) f.push(sinNota.length === 1 ? `nota de ${C.AREAS[sinNota[0]]?.nombre}` : `${sinNota.length} áreas sin nota`);
  const c = conducta(est, aula, pid);
  if (!c) f.push('conducta');
  return f;
}

// ---------------------------------------------------------------- documentos
export function modeloProgreso(est, aula, pid, incidencias = []) {
  const esc = escala(aula);
  const ps = periodos(aula);
  const anual = pid === ANUAL;
  const areas = areasDeAula(aula);
  const tipoP = ps[0]?.tipo === 'trimestre' ? 'TRIMESTRE' : 'BIMESTRE';
  const b = [];
  b.push({ t: 'titulo', lineas: ['INFORME DE PROGRESO DE LAS COMPETENCIAS DEL ESTUDIANTE', `AÑO ESCOLAR ${CAL.ANIO} · ${anual ? 'INFORME FINAL DEL AÑO' : nombrePeriodo(aula, pid).toUpperCase()}`] });
  b.push({ t: 'tabla', anchos: [24, 37, 20, 19], cab: 0, bandas: false, filas: [
    [{ texto: 'Institución educativa', b: true, gris: true }, aula.ie || '', { texto: 'Nivel', b: true, gris: true }, C.NIVELES[aula.nivel]?.nombre || ''],
    [{ texto: 'Estudiante', b: true, gris: true }, nombreCompleto(est, aula.formatoNombre === 'apellidos' ? 'apellidos' : 'nombres'), { texto: 'Grado y sección', b: true, gris: true }, `${aula.nivel === 'inicial' ? `${aula.grado} años` : `${aula.grado}.°`}${aula.seccion ? ` “${aula.seccion}”` : ''}`],
    [{ texto: 'Docente o tutor(a)', b: true, gris: true }, aula.docente || '', { texto: 'Periodo', b: true, gris: true }, anual ? `Año ${CAL.ANIO}` : nombrePeriodo(aula, pid)],
  ] });
  b.push({ t: 'h', texto: '1. Calificaciones y recomendaciones por área' });
  if (anual) {
    const wP = ps.length === 3 ? 6.5 : 5.5;
    const anchos = [19, ...ps.map(() => wP), 8];
    anchos.push(100 - anchos.reduce((x, y) => x + y, 0));
    b.push({ t: 'tabla', anchos, cab: 1, bandas: true, filas: [
      [B('Área curricular'), ...ps.map((p) => ({ texto: p.corto, b: true, c: true })), { texto: 'Final', b: true, c: true }, B('Recomendaciones pedagógicas')],
      ...areas.map((a) => [B(C.AREAS[a]?.nombre || a), ...ps.map((p) => ({ texto: notaPeriodo(est, aula, p.id, a), c: true })), { texto: notaFinal(est, aula, a), c: true, b: true, ...(bajo(notaFinal(est, aula, a), esc) ? { color: 'C00000' } : {}) }, recomendacion(est, aula, ANUAL, a)]),
    ] });
  } else {
    b.push({ t: 'tabla', anchos: [22, 10, 68], cab: 1, bandas: true, filas: [
      [B('Área curricular'), { texto: esc === 'literal' ? 'Nivel' : 'Nota', b: true, c: true }, B('Recomendaciones pedagógicas')],
      ...areas.map((a) => {
        const n = notaPeriodo(est, aula, pid, a);
        return [B(C.AREAS[a]?.nombre || a), { texto: n, c: true, b: true, ...(bajo(n, esc) ? { color: 'C00000' } : {}) }, recomendacion(est, aula, pid, a)];
      }),
    ] });
  }
  b.push({ t: 'h', texto: '2. Conducta' });
  const cv = conducta(est, aula, pid);
  b.push({ t: 'tabla', anchos: [20, 80], cab: 1, bandas: false, filas: [
    [{ texto: 'Nota de conducta', b: true, c: true, gris: true }, { texto: 'Descripción del comportamiento', b: true, gris: true }],
    [{ texto: cv, b: true, c: true, ...(conductaDesaprobada(cv, aula) ? { color: 'C00000' } : {}) }, descConducta(est, aula, pid, incidencias)],
  ] });
  b.push({ t: 'h', texto: '3. Asistencia y puntualidad' });
  const as = asistencia(est, aula, pid);
  const par = (j, i, uno, varios) => `${j || '__'} justificada${j === '1' ? '' : 's'}, ${i || '__'} injustificada${i === '1' ? '' : 's'}`;
  b.push({ t: 'tabla', anchos: [50, 50], cab: 0, bandas: false, filas: [
    [[B('Inasistencias: '), R(par(as.fj, as.fi))], [B('Tardanzas: '), R(par(as.tj, as.ti))]],
  ] });
  b.push({ t: 'p', r: [It(esc === 'literal'
    ? 'Escala literal: AD = logro destacado; A = logro esperado; B = en proceso; C = en inicio.'
    : 'Escala vigesimal de 0 a 20 (R.M. N.° 751-2026-MINEDU, num. 5.1.2).'), It(' La nota de conducta menor a 11 lleva una descripción del comportamiento (num. 6.1.4).')], despues: 0 });
  b.push({ t: 'firmas', nombres: [[B('Docente o tutor(a)'), R(aula.docente ? '\n' + aula.docente : '')], [B('Director(a)')], [B('Padre, madre o apoderado')]], antes: 10 });
  return { logo: aula.encabezado !== false, bloques: b };
}
const bajo = (v, esc) => (v === '' ? false : esc === 'literal' ? v === 'C' : Number(v) < 11);

// Registro auxiliar de un área en un periodo
export function modeloRegistroArea(aula, pid, area) {
  const esc = escala(aula);
  const evs = evals(aula, pid, area, false);
  const ests = aula.estudiantes;
  const wN = 6, wNom = 35, wProm = 11, wFin = 9;
  const resto = 100 - wN - wNom - wProm - wFin;
  const wE = resto / evs.length;
  const b = [];
  b.push({ t: 'titulo', lineas: ['REGISTRO AUXILIAR DE EVALUACIÓN', `${C.AREAS[area]?.nombre || area} · ${nombrePeriodo(aula, pid)} · ${CAL.ANIO}`] });
  b.push({ t: 'p', r: [R([aula.ie, CAL.aulaTexto(aula), aula.docente ? `Docente: ${aula.docente}` : ''].filter(Boolean).join(' · '))], align: 'c', despues: 3 });
  b.push({ t: 'tabla', chico: evs.length > 6, anchos: [wN, wNom, ...evs.map(() => wE), wProm, wFin], cab: 1, bandas: true, filas: [
    [{ texto: 'N.°', b: true, c: true }, B('Apellidos y nombres'), ...evs.map((e) => ({ texto: e.nombre, b: true, c: true })), { texto: esc === 'literal' ? 'Sugerido' : 'Promedio', b: true, c: true }, { texto: 'Nota', b: true, c: true }],
    ...ests.map((e, i) => {
      const ra = regArea(e, pid, area, false);
      const nota = notaPeriodo(e, aula, pid, area);
      return [{ texto: String(i + 1), c: true }, nombreCompleto(e, 'apellidos'),
        ...evs.map((ev) => ({ texto: ra ? valido(ra.e[ev.id], esc) || '' : '', c: true })),
        { texto: promedioPeriodo(e, aula, pid, area), c: true },
        { texto: nota, c: true, b: true, ...(bajo(nota, esc) ? { color: 'C00000' } : {}) }];
    }),
  ] });
  return { logo: false, bloques: b };
}

// Consolidado del aula: notas de todas las áreas, conducta y asistencia en un periodo
export function modeloConsolidado(aula, pid) {
  const esc = escala(aula);
  const areas = areasDeAula(aula);
  const wN = 4, wNom = 28, wC = 6.5, wF = 5.5;
  const wA = (100 - wN - wNom - wC - wF * 2) / areas.length;
  const b = [];
  b.push({ t: 'titulo', lineas: ['CONSOLIDADO DE CALIFICACIONES', `${nombrePeriodo(aula, pid)} · ${CAL.ANIO}`] });
  b.push({ t: 'p', r: [R([aula.ie, CAL.aulaTexto(aula), aula.docente ? `Docente: ${aula.docente}` : ''].filter(Boolean).join(' · '))], align: 'c', despues: 3 });
  b.push({ t: 'tabla', chico: true, anchos: [wN, wNom, ...areas.map(() => wA), wC, wF, wF], cab: 1, bandas: true, filas: [
    [{ texto: 'N.°', b: true }, { texto: 'Apellidos y nombres', b: true, izq: true }, ...areas.map((a) => ({ texto: ABREV[a] || a, b: true })), { texto: 'Cond.', b: true }, { texto: 'Faltas', b: true }, { texto: 'Tard.', b: true }],
    ...aula.estudiantes.map((e, i) => {
      const as = asistencia(e, aula, pid);
      const cv = conducta(e, aula, pid);
      const suma = (x, y) => (x === '' && y === '' ? '' : String(ent(x) + ent(y)));
      return [{ texto: String(i + 1) }, { texto: nombreCompleto(e, 'apellidos'), izq: true },
        ...areas.map((a) => { const n = notaPeriodo(e, aula, pid, a); return { texto: n, ...(bajo(n, esc) ? { color: 'C00000', b: true } : {}) }; }),
        { texto: cv, b: true, ...(conductaDesaprobada(cv, aula) ? { color: 'C00000' } : {}) }, { texto: suma(as.fj, as.fi) }, { texto: suma(as.tj, as.ti) }];
    }),
  ] });
  b.push({ t: 'p', r: [It(`Áreas: ${areas.map((a) => `${ABREV[a] || a} = ${C.AREAS[a]?.nombre}`).join('; ')}. En rojo: ${esc === 'literal' ? 'nivel C (en inicio)' : 'notas menores a 11'}.`)] });
  return { logo: false, bloques: b };
}

// Limpieza al abrir el aula
export function normalizarRegistro(est) {
  const r = est.registro;
  if (!r || typeof r !== 'object' || Array.isArray(r)) { delete est.registro; return; }
  const limpio = {};
  for (const [pid, x] of Object.entries(r)) {
    if (!/^(P[1-6]|A)$/.test(pid) || !x || typeof x !== 'object') continue;
    const o = { n: {}, cond: String(x.cond ?? '').slice(0, 3), fj: String(x.fj ?? '').slice(0, 3), fi: String(x.fi ?? '').slice(0, 3), tj: String(x.tj ?? '').slice(0, 3), ti: String(x.ti ?? '').slice(0, 3) };
    if (typeof x.condDesc === 'string') o.condDesc = x.condDesc.slice(0, 3000);
    if (Number.isInteger(x.cv)) o.cv = x.cv;
    for (const [a, n] of Object.entries(x.n || {})) {
      if (!C.AREAS[a] || !n || typeof n !== 'object') continue;
      const e = {};
      for (const [k, v] of Object.entries(n.e || {}).slice(0, MAX_EVAL * 2)) if (/^e\d{1,3}$/.test(k)) e[k] = String(v ?? '').slice(0, 4);
      o.n[a] = { e, f: String(n.f ?? '').slice(0, 4) };
      if (typeof n.rec === 'string') o.n[a].rec = n.rec.slice(0, 3000);
      if (Number.isInteger(n.v) && n.v >= 0 && n.v < 1000) o.n[a].v = n.v;
    }
    limpio[pid] = o;
  }
  est.registro = limpio;
}
