// Resumen del aula: las alertas de las fichas de trayectoria en una sola vista,
// para la revisión de la primera semana de clases (R.M. N.° 751-2026-MINEDU,
// num. 6.1.2) y para la planificación del año.
import { NIVELES, AREAS, LOGROS, LECTORA, NECESIDADES, BARRERAS } from './curriculo.js';
import * as G from './generator.js';
import { R, B, It } from './modelo.js';

const nombre = (e) => G.nombreLista(e);
const lista = (ests, max = 12) => {
  const n = ests.map(nombre);
  return n.length > max ? `${n.slice(0, max).join('; ')} y ${n.length - max} más` : n.join('; ');
};

function barrerasReales(e) {
  return (e.barreras || []).filter((b) => b !== 'ninguna' && BARRERAS.some((x) => x.id === b));
}

// Alertas de un estudiante (lo que el siguiente docente debe saber primero)
export function alertasDe(e, aula) {
  const out = [];
  const areas = G.areasDeAula(aula);
  const enInicio = areas.filter((a) => e.logros[a] === 'C').map((a) => AREAS[a]?.corto || AREAS[a]?.nombre || a);
  if (enInicio.length) out.push({ tipo: 'aprendizaje', txt: `En inicio (C) en ${G.joinY(enInicio)}` });
  const calif = areas.filter((a) => e.logros[a]).length;
  const enProceso = areas.filter((a) => e.logros[a] === 'B').length;
  if (calif && enProceso >= Math.max(3, calif / 2)) out.push({ tipo: 'aprendizaje', txt: `En proceso (B) en ${enProceso} áreas` });
  if (e.lectora === 'LI' || e.lectora === 'NL') {
    const o = LECTORA.find((x) => x.v === e.lectora);
    out.push({ tipo: 'lectura', txt: aula.nivel === 'inicial' ? `Comprensión de textos: ${o.li.toLowerCase()}` : (e.lectora === 'LI' ? 'Comprensión lectora: nivel literal' : 'Comprensión lectora: aún no alcanza el nivel literal') });
  }
  if (G.conductaDesaprobada(e, aula)) out.push({ tipo: 'conducta', txt: `Conducta desaprobada (${e.conducta}): matrícula condicional` });
  if (e.asistencia === 'C' || e.asistencia === 'O') {
    const f = String(e.faltas ?? '').trim();
    out.push({ tipo: 'asistencia', txt: `Asistencia irregular${f ? ` (${f} faltas)` : ''}` });
  }
  if (e.puntualidad === 'C') out.push({ tipo: 'asistencia', txt: 'Tardanzas frecuentes' });
  if (e.participa === 'C' || e.apoyo === 'C') out.push({ tipo: 'familia', txt: 'Poco acompañamiento de la familia' });
  if (e.situacion === 'AC' || e.situacion === 'C') out.push({ tipo: 'familia', txt: 'La situación familiar le ha afectado' });
  if (e.relacion === 'D') out.push({ tipo: 'convivencia', txt: 'Relación con dificultades con sus compañeros' });
  const bs = barrerasReales(e).map((id) => BARRERAS.find((x) => x.id === id).l.toLowerCase());
  if (bs.length) out.push({ tipo: 'barreras', txt: `Barreras: ${G.joinY(bs)}` });
  const nec = e.necesidades || [];
  if (nec.includes('evaluacion')) out.push({ tipo: 'salud', txt: 'Podría requerir una evaluación especializada' });
  if (nec.includes('salud')) out.push({ tipo: 'salud', txt: 'Condición de salud en seguimiento' });
  if (nec.includes('emociones')) out.push({ tipo: 'convivencia', txt: 'Necesita apoyo socioemocional' });
  if (e.informe) out.push({ tipo: 'informe', txt: 'Tiene informe pedagógico (Anexo N.° 1)' });
  return out;
}

export function tieneFichas(aula) {
  return !!aula && (aula.estudiantes || []).some((e) => Object.keys(e.logros || {}).length || e.conducta || e.asistencia);
}

export function calcularResumen(aula) {
  const ests = aula.estudiantes || [];
  const areas = G.areasDeAula(aula);
  const porArea = areas.map((id) => {
    const cuenta = Object.fromEntries(LOGROS.map((l) => [l.v, 0]));
    const enInicio = [];
    for (const e of ests) {
      const v = e.logros[id];
      if (cuenta[v] !== undefined) cuenta[v]++;
      if (v === 'C') enInicio.push(e);
    }
    return { id, nombre: AREAS[id]?.nombre || id, cuenta, enInicio };
  });
  const prioridad = ests.map((e) => ({ e, alertas: alertasDe(e, aula) }))
    .filter((x) => x.alertas.length)
    .sort((x, y) => y.alertas.length - x.alertas.length || nombre(x.e).localeCompare(nombre(y.e), 'es'));
  const lectora = LECTORA.map((o) => ({ ...o, ests: ests.filter((e) => e.lectora === o.v) }));
  const conductaBaja = ests.filter((e) => G.conductaDesaprobada(e, aula));
  const asistencia = ests.filter((e) => e.asistencia === 'C' || e.asistencia === 'O');
  const tardanzas = ests.filter((e) => e.puntualidad === 'C');
  const familia = ests.filter((e) => e.participa === 'C' || e.apoyo === 'C');
  const situacion = ests.filter((e) => e.situacion === 'AC' || e.situacion === 'C');
  const relacion = ests.filter((e) => e.relacion === 'D');
  const conBarreras = ests.filter((e) => barrerasReales(e).length);
  const necesidades = NECESIDADES.map((n) => ({ ...n, ests: ests.filter((e) => (e.necesidades || []).includes(n.id)) }))
    .filter((n) => n.ests.length).sort((a, b) => b.ests.length - a.ests.length);
  const conInforme = ests.filter((e) => e.informe);
  return {
    total: ests.length,
    hombres: ests.filter((e) => e.sexo === 'M').length,
    mujeres: ests.filter((e) => e.sexo === 'F').length,
    porArea, prioridad, lectora, conductaBaja, asistencia, tardanzas, familia, situacion, relacion, conBarreras, necesidades, conInforme,
    algunaC: ests.filter((e) => areas.some((a) => e.logros[a] === 'C')),
    lecturaBaja: ests.filter((e) => e.lectora === 'LI' || e.lectora === 'NL'),
  };
}

export function sugerencias(aula, r) {
  const s = [];
  const n = r.total || 1;
  for (const a of r.porArea) {
    if (a.enInicio.length && a.enInicio.length >= Math.max(2, n * 0.2)) s.push(`Priorizar el reforzamiento en ${a.nombre}: ${a.enInicio.length} estudiante${a.enInicio.length === 1 ? '' : 's'} terminaron el año en inicio (C).`);
  }
  if (r.lecturaBaja.length && r.lecturaBaja.length >= Math.max(2, n * 0.2)) {
    s.push(aula.nivel === 'inicial'
      ? `Fortalecer la escucha y comprensión de cuentos: ${r.lecturaBaja.length} niños y niñas aún están en proceso o en inicio.`
      : `Fortalecer la comprensión inferencial y crítica en La Hora de la Lectura y el Plan Lector: ${r.lecturaBaja.length} estudiantes se quedaron en el nivel literal o aún no lo alcanzan.`);
  }
  if (r.conductaBaja.length) s.push(`Hacer seguimiento desde el inicio del año a ${r.conductaBaja.length === 1 ? 'el estudiante' : `los ${r.conductaBaja.length} estudiantes`} con matrícula condicional por conducta y acordar compromisos con su familia.`);
  if (r.asistencia.length || r.tardanzas.length) s.push(`Coordinar con las familias la asistencia y puntualidad de ${r.asistencia.length + r.tardanzas.length > 1 ? `${new Set([...r.asistencia, ...r.tardanzas]).size} estudiantes` : '1 estudiante'}.`);
  if (r.familia.length) s.push(`Programar reuniones o visitas con las familias que acompañan poco a sus hijos (${r.familia.length}).`);
  if (r.conBarreras.length) s.push(`Prever desde marzo los apoyos educativos de ${r.conBarreras.length} estudiante${r.conBarreras.length === 1 ? '' : 's'} con barreras identificadas (ver punto 6).`);
  if (r.necesidades.some((x) => ['evaluacion', 'salud'].includes(x.id)) || r.conBarreras.some((e) => (e.barreras || []).includes('nee')))
    s.push('Elaborar el informe pedagógico (Anexo N.° 1) de los estudiantes con señales de alerta y gestionar el apoyo del SAANEE o del servicio que corresponda.');
  if (r.relacion.length) s.push('Fortalecer la convivencia desde la tutoría con actividades de integración del grupo.');
  if (!s.length) s.push('El aula no presenta alertas significativas: se sugiere mantener las estrategias y el acompañamiento del año anterior.');
  s.push('Revisar las fichas individuales durante la primera semana de clases para ajustar la planificación y los apoyos (R.M. N.° 751-2026-MINEDU, num. 6.1.2).');
  return s;
}

export function modeloResumen(aula) {
  const r = calcularResumen(aula);
  const nivel = NIVELES[aula.nivel];
  const b = [];
  b.push({ t: 'titulo', lineas: ['RESUMEN DEL AULA', `FICHAS DE TRAYECTORIA EDUCATIVA ${aula.anio}`] });
  b.push({ t: 'p', align: 'c', r: [B(nivel.gradoTexto(aula.grado, aula.seccion)), R(` · ${r.total} estudiantes (${r.hombres} hombres y ${r.mujeres} mujeres)`)], despues: 0.5 });
  if (aula.ie || aula.docente) b.push({ t: 'p', align: 'c', r: [R([aula.ie, aula.docente ? `Docente: ${aula.docente}` : ''].filter(Boolean).join(' · '))], despues: 0.5 });
  b.push({ t: 'p', r: [It(`Resumen elaborado a partir de las fichas de trayectoria del año ${aula.anio}, para la revisión de la primera semana de clases y la planificación del nuevo año (R.M. N.° 751-2026-MINEDU, numeral 6.1.2).`)], antes: 2, despues: 2 });

  b.push({ t: 'h', texto: '1. ESTUDIANTES QUE REQUIEREN ATENCIÓN PRIORITARIA' });
  if (r.prioridad.length) {
    b.push({ t: 'tabla', anchos: [6, 34, 60], cab: 1, bandas: true, filas: [
      [{ texto: 'N.°', b: true, c: true }, B('Estudiante'), B('Alertas')],
      ...r.prioridad.map((x, i) => [{ texto: String(i + 1), c: true }, nombre(x.e), x.alertas.map((a) => a.txt).join('\n')]),
    ] });
  } else b.push({ t: 'p', r: [R('Ningún estudiante presenta alertas en sus fichas.')] });

  b.push({ t: 'h', texto: '2. LOGROS DE APRENDIZAJE POR ÁREA' });
  b.push({ t: 'tabla', anchos: [26, 8, 8, 8, 8, 42], cab: 1, bandas: true, filas: [
    [B('Área'), ...LOGROS.map((l) => ({ texto: l.v, b: true, c: true })), B('En inicio (C)')],
    ...r.porArea.map((a) => [a.nombre, ...LOGROS.map((l) => ({ texto: String(a.cuenta[l.v] || 0), c: true })), lista(a.enInicio) || '—']),
  ] });

  if (r.lectora.some((x) => x.ests.length)) {
    b.push({ t: 'h', texto: '3. COMPRENSIÓN LECTORA' });
    b.push({ t: 'tabla', anchos: [26, 10, 64], cab: 1, bandas: true, filas: [
      [B('Nivel'), { texto: 'N.°', b: true, c: true }, B('Estudiantes')],
      ...r.lectora.map((x) => [aula.nivel === 'inicial' ? x.li : x.l, { texto: String(x.ests.length), c: true }, x.v === 'CR' || x.v === 'IN' ? (x.ests.length ? `${x.ests.length} estudiante${x.ests.length === 1 ? '' : 's'}` : '—') : (lista(x.ests) || '—')]),
    ] });
  }

  b.push({ t: 'h', texto: '4. CONDUCTA, ASISTENCIA Y PUNTUALIDAD' });
  const v4 = [];
  v4.push([B('Nota de conducta menor a 11 (matrícula condicional): '), R(r.conductaBaja.length ? r.conductaBaja.map((e) => `${nombre(e)} (${e.conducta})`).join('; ') : 'ninguno.')]);
  v4.push([B('Asistencia irregular: '), R(r.asistencia.length ? r.asistencia.map((e) => `${nombre(e)}${String(e.faltas ?? '').trim() ? ` (${e.faltas} faltas)` : ''}`).join('; ') : 'ninguno.')]);
  v4.push([B('Tardanzas frecuentes: '), R(r.tardanzas.length ? lista(r.tardanzas) : 'ninguno.')]);
  v4.forEach((x) => b.push({ t: 'vineta', r: x }));

  b.push({ t: 'h', texto: '5. FAMILIA Y CONVIVENCIA' });
  b.push({ t: 'vineta', r: [B('Poco acompañamiento de la familia: '), R(r.familia.length ? lista(r.familia) : 'ninguno.')] });
  b.push({ t: 'vineta', r: [B('La situación familiar le ha afectado: '), R(r.situacion.length ? lista(r.situacion) : 'ninguno.')] });
  b.push({ t: 'vineta', r: [B('Relación con dificultades con sus compañeros: '), R(r.relacion.length ? lista(r.relacion) : 'ninguno.')] });

  b.push({ t: 'h', texto: '6. BARRERAS Y APOYOS EDUCATIVOS' });
  if (r.conBarreras.length) {
    b.push({ t: 'tabla', anchos: [26, 37, 37], cab: 1, bandas: true, filas: [
      [B('Estudiante'), B('Barrera educativa'), B('Apoyo educativo que requiere')],
      ...r.conBarreras.map((e) => [nombre(e), G.textoCampo(e, aula, 'barrera'), G.textoCampo(e, aula, 'apoyo')]),
    ] });
  } else b.push({ t: 'p', r: [R('No se registraron barreras educativas en las fichas.')] });

  if (r.necesidades.length) {
    b.push({ t: 'h', texto: '7. NECESIDADES MÁS FRECUENTES' });
    b.push({ t: 'tabla', anchos: [30, 8, 62], cab: 1, bandas: true, filas: [
      [B('Necesidad'), { texto: 'N.°', b: true, c: true }, B('Estudiantes')],
      ...r.necesidades.slice(0, 8).map((n) => [n.l, { texto: String(n.ests.length), c: true }, lista(n.ests)]),
    ] });
  }

  b.push({ t: 'h', texto: `${r.necesidades.length ? 8 : 7}. SUGERENCIAS PARA LA PLANIFICACIÓN` });
  sugerencias(aula, r).forEach((t) => b.push({ t: 'vineta', r: [R(t)] }));
  return { logo: false, bloques: b };
}
