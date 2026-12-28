// Registro de incidencias y conducta del aula, según los Lineamientos para la
// gestión de la disciplina escolar en la Educación Básica (D.S. N.° 021-2026-MINEDU)
// y la R.M. N.° 751-2026-MINEDU (num. 6.1.3: el docente interviene ante conductas
// inadecuadas y determina las medidas correctivas en faltas leves).
import { R, B, It, marca } from './modelo.js';
import { nombreCompleto, genero } from './generator.js';
import * as CAL from './calendario.js';

export const TIPOS = [
  { v: 'leve', l: 'Falta leve' },
  { v: 'grave', l: 'Falta grave' },
  { v: 'muy_grave', l: 'Falta muy grave' },
  { v: 'positiva', l: 'Conducta positiva' },
];
export const TIPO_LABEL = Object.fromEntries(TIPOS.map((t) => [t.v, t.l]));

// Faltas leves: las define el Reglamento Interno de cada I.E. (num. 7.2). Ejemplos frecuentes:
export const LEVES = [
  { id: 'presentacion', t: 'Incumplimiento de las reglas de presentación personal' },
  { id: 'tardanza', t: 'Tardanza injustificada' },
  { id: 'clase', t: 'Interrumpe el desarrollo de la clase' },
  { id: 'acuerdos', t: 'Incumple los acuerdos de convivencia del aula' },
  { id: 'materiales', t: 'Uso inadecuado de materiales o espacios' },
  { id: 'otra', t: 'Otra falta leve del Reglamento Interno' },
];
// Faltas graves (num. 7.3.1, resumen)
export const GRAVES = [
  { id: 'a', t: 'Deteriorar o usar mal el mobiliario o las instalaciones, sin llegar al vandalismo' },
  { id: 'b', t: 'Reincidir en faltas leves (tres o más en el año escolar, registradas e informadas)' },
  { id: 'c', t: 'Uso indebido de celulares u otros dispositivos similares' },
  { id: 'd', t: 'Más de tres tardanzas injustificadas en un bimestre' },
  { id: 'e', t: 'Agresión física leve sin lesión, o cualquier agresión psicológica' },
  { id: 'f', t: 'Posesión de sustancias prohibidas, sin fines de venta' },
  { id: 'g', t: 'Presentar justificaciones con firma o contenido falso' },
  { id: 'h', t: 'Acciones que vulneran la intimidad, la dignidad o la integridad de otra persona' },
  { id: 'i', t: 'Incitar o condicionar a otros a conductas peligrosas o humillantes (retos, apuestas)' },
  { id: 'j', t: 'Atentar contra la imagen de la institución educativa' },
];
// Faltas muy graves (num. 7.3.2, resumen)
export const MUY_GRAVES = [
  { id: 'a', t: 'Actos o discursos de odio, o apología de la violencia' },
  { id: 'b', t: 'Actos de discriminación' },
  { id: 'c', t: 'Conductas de connotación sexual, acoso o violencia sexual' },
  { id: 'd', t: 'Acoso escolar, presencial o virtual' },
  { id: 'e', t: 'Alteración violenta del orden o de la tranquilidad en la I.E.' },
  { id: 'f', t: 'Daño intencional o destrucción de la infraestructura educativa' },
  { id: 'g', t: 'Extorsión, coacción o cobro ilegal de cupos' },
  { id: 'h', t: 'Falsa denuncia, difamación u obstrucción contra el personal de la I.E.' },
  { id: 'i', t: 'Falsificación de documentos oficiales' },
  { id: 'j', t: 'Uso o difusión no autorizada de información o datos personales' },
  { id: 'k', t: 'Fraude en evaluaciones' },
  { id: 'l', t: 'Organizar o captar para actividades delictivas o de apuestas' },
  { id: 'm', t: 'Promover o comercializar sustancias prohibidas' },
  { id: 'n', t: 'Portar o usar armas u objetos punzocortantes' },
  { id: 'o', t: 'Suplantación de identidad, incluso en redes sociales' },
  { id: 'p', t: 'Portar o fabricar artefactos incendiarios o explosivos' },
  { id: 'q', t: 'Grabar o difundir imágenes o videos que vulneran la intimidad' },
  { id: 'r', t: 'Hurto o robo' },
];
export const POSITIVAS = [
  { id: 'ayuda', t: 'Ayuda a sus compañeros', frase: 'ayudó a sus compañeros' },
  { id: 'respeto', t: 'Trato respetuoso y amable', frase: 'mostró respeto y buen trato con los demás' },
  { id: 'responsable', t: 'Responsabilidad con sus tareas', frase: 'cumplió con responsabilidad sus tareas y compromisos' },
  { id: 'participa', t: 'Participación destacada', frase: 'participó con entusiasmo en las actividades de clase' },
  { id: 'honestidad', t: 'Honestidad', frase: 'actuó con honestidad' },
  { id: 'paz', t: 'Resolvió un conflicto de forma pacífica', frase: 'contribuyó a resolver un conflicto de forma pacífica' },
  { id: 'otra', t: 'Otra conducta positiva', frase: '' },
];
// Medidas correctivas (sección VIII). El docente las aplica en faltas leves.
export const MEDIDAS = [
  { id: 'verbal', t: 'Amonestación verbal' },
  { id: 'reparacion', t: 'Reparación del daño' },
  { id: 'restriccion', t: 'Restricción temporal del recreo o de actividades extracurriculares, bajo supervisión y sin privarle de alimentación ni descanso' },
  { id: 'separacion', t: 'Separación temporal del aula, permaneciendo en la I.E. bajo supervisión' },
];
export const LUGARES = [
  { id: 'aula', t: 'Aula' }, { id: 'patio', t: 'Patio o recreo' }, { id: 'formacion', t: 'Formación' },
  { id: 'ingreso', t: 'Ingreso o salida' }, { id: 'banos', t: 'Servicios higiénicos' }, { id: 'virtual', t: 'Redes o entorno virtual' },
  { id: 'fuera', t: 'Actividad fuera de la I.E.' }, { id: 'otro', t: 'Otro lugar' },
];
export const MEDIOS = [
  { id: 'cuaderno', t: 'Cuaderno de control o agenda' }, { id: 'llamada', t: 'Llamada telefónica' }, { id: 'mensaje', t: 'Mensaje (WhatsApp)' },
  { id: 'reunion', t: 'Reunión presencial' }, { id: 'esquela', t: 'Comunicado impreso' },
];

const FECHA = /^\d{4}-\d{2}-\d{2}$/;
const txt = (v, max) => (typeof v === 'string' ? v.slice(0, max) : '');
const nuevoId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);

export function nuevaIncidencia(datos = {}) {
  return {
    id: nuevoId(), fecha: CAL.hoyISO(), hora: '', lugar: 'aula', lugarOtro: '', est: [], tipo: 'leve', falta: '', faltaTxt: '',
    hechos: '', testigos: '', accion: '', version: '', medidas: [], medidaTxt: '',
    familia: { fecha: '', medio: '' }, director: '', compromisos: '', manual: {}, creado: new Date().toISOString(),
    ...datos,
  };
}
export function normalizar(x, idsEst) {
  if (!x || typeof x !== 'object') return null;
  const tipo = TIPOS.some((t) => t.v === x.tipo) ? x.tipo : 'leve';
  const lista = listaFaltas(tipo);
  const inc = nuevaIncidencia({
    id: /^[a-z0-9]{4,30}$/i.test(String(x.id || '')) ? String(x.id) : nuevoId(),
    fecha: FECHA.test(x.fecha || '') ? x.fecha : CAL.hoyISO(),
    hora: /^\d{1,2}:\d{2}$/.test(x.hora || '') ? x.hora : '',
    lugar: LUGARES.some((l) => l.id === x.lugar) ? x.lugar : 'aula',
    lugarOtro: txt(x.lugarOtro, 80),
    est: (Array.isArray(x.est) ? x.est : []).filter((id) => idsEst.includes(id)).slice(0, 40),
    tipo,
    falta: lista.some((f) => f.id === x.falta) ? x.falta : '',
    faltaTxt: txt(x.faltaTxt, 200),
    hechos: txt(x.hechos, 4000), testigos: txt(x.testigos, 400), accion: txt(x.accion, 1500), version: txt(x.version, 3000),
    medidas: (Array.isArray(x.medidas) ? x.medidas : []).filter((m) => MEDIDAS.some((o) => o.id === m)),
    medidaTxt: txt(x.medidaTxt, 600),
    familia: { fecha: FECHA.test(x.familia?.fecha || '') ? x.familia.fecha : '', medio: MEDIOS.some((m) => m.id === x.familia?.medio) ? x.familia.medio : '' },
    director: FECHA.test(x.director || '') ? x.director : '',
    compromisos: txt(x.compromisos, 2000),
    manual: {},
    creado: typeof x.creado === 'string' ? x.creado.slice(0, 30) : new Date().toISOString(),
  });
  if (x.manual && typeof x.manual === 'object') for (const [k, v] of Object.entries(x.manual).slice(0, 60)) if (/^msg_[a-z0-9]{4,30}$/i.test(k) && typeof v === 'string') inc.manual[k] = v.slice(0, 3000);
  return inc;
}
export function normalizarLista(lista, aula) {
  const ids = (aula.estudiantes || []).map((e) => e.id);
  return (Array.isArray(lista) ? lista : []).slice(0, 2000).map((x) => normalizar(x, ids)).filter(Boolean);
}

export function listaFaltas(tipo) {
  return tipo === 'grave' ? GRAVES : tipo === 'muy_grave' ? MUY_GRAVES : tipo === 'positiva' ? POSITIVAS : LEVES;
}
export const esFalta = (inc) => inc.tipo !== 'positiva';
export function faltaLabel(inc) {
  const f = listaFaltas(inc.tipo).find((x) => x.id === inc.falta);
  if (!f) return inc.faltaTxt || '';
  if (f.id === 'otra') return inc.faltaTxt || f.t;
  return f.t;
}
export function lugarLabel(inc) {
  if (inc.lugar === 'otro') return inc.lugarOtro || 'Otro lugar';
  return LUGARES.find((l) => l.id === inc.lugar)?.t || '';
}
export function medidasLabel(inc) {
  const l = inc.medidas.map((m) => MEDIDAS.find((o) => o.id === m)?.t).filter(Boolean);
  if (inc.medidaTxt) l.push(inc.medidaTxt);
  return l;
}
export function pendientes(inc) {
  const p = [];
  if (!inc.est.length) p.push('estudiante');
  if (!inc.falta) p.push(inc.tipo === 'positiva' ? 'conducta' : 'falta');
  if (!inc.hechos.trim()) p.push('descripción de los hechos');
  if (inc.tipo === 'leve' && !inc.medidas.length && !inc.medidaTxt.trim()) p.push('medida correctiva');
  if ((inc.tipo === 'grave' || inc.tipo === 'muy_grave') && !inc.director) p.push('comunicar al director');
  if (esFalta(inc) && !inc.familia.fecha) p.push('comunicar a la familia');
  return p;
}

// Incidencias de un estudiante entre dos fechas
export function deEst(lista, estId, desde = '0000-00-00', hasta = '9999-99-99') {
  return lista.filter((i) => i.est.includes(estId) && i.fecha >= desde && i.fecha <= hasta).sort((a, b) => (a.fecha < b.fecha ? -1 : 1));
}
export function resumenEst(lista, estId, desde, hasta) {
  const l = deEst(lista, estId, desde, hasta);
  return {
    total: l.length,
    leves: l.filter((i) => i.tipo === 'leve'),
    graves: l.filter((i) => i.tipo === 'grave' || i.tipo === 'muy_grave'),
    positivas: l.filter((i) => i.tipo === 'positiva'),
  };
}

// Alertas del aula según los lineamientos
export function alertas(aula, lista, hoy = CAL.hoyISO()) {
  const per = CAL.periodosAula(aula);
  const p = CAL.periodoDe(hoy, per) || per[0];
  const out = [];
  for (const e of aula.estudiantes) {
    const anual = lista.filter((i) => i.tipo === 'leve' && i.est.includes(e.id));
    const enP = p ? anual.filter((i) => i.fecha >= p.ini && i.fecha <= p.fin) : [];
    if (enP.length >= 3) out.push({ tipo: 'leves-periodo', est: e, n: enP.length, texto: `${enP.length} faltas leves en el ${p.nombre}. Según los lineamientos, tres faltas leves en el bimestre pueden dar lugar a una suspensión, que decide el director: infórmale.` });
    else if (anual.length >= 3) out.push({ tipo: 'leves-anio', est: e, n: anual.length, texto: `${anual.length} faltas leves en el año. La reincidencia (tres o más faltas leves registradas e informadas) se considera falta grave.` });
  }
  for (const i of lista) {
    if ((i.tipo === 'grave' || i.tipo === 'muy_grave') && !i.director) out.push({ tipo: 'director', inc: i, texto: `${TIPO_LABEL[i.tipo]} del ${CAL.fechaTexto(i.fecha)} sin comunicar al director (plazo máximo: 24 horas).` });
  }
  const sinFamilia = lista.filter((i) => esFalta(i) && !i.familia.fecha);
  if (sinFamilia.length) out.push({ tipo: 'familia', n: sinFamilia.length, texto: `${sinFamilia.length} falta${sinFamilia.length === 1 ? '' : 's'} sin comunicar a la familia.` });
  return out;
}

// ---------------------------------------------------------------- textos
export function mensajeAuto(inc, est, aula) {
  const nombre = nombreCompleto(est, 'nombres');
  const fecha = CAL.fechaTexto(inc.fecha, true);
  const falta = faltaLabel(inc);
  if (inc.tipo === 'positiva') {
    const p = POSITIVAS.find((x) => x.id === inc.falta);
    const frase = p?.frase || (inc.faltaTxt ? inc.faltaTxt.charAt(0).toLowerCase() + inc.faltaTxt.slice(1) : 'tuvo un comportamiento destacado');
    return `Nos alegra comunicarle que el día ${fecha}, ${nombre} ${frase}. Felicitamos su actitud y le pedimos reconocer en casa este buen comportamiento, que es un ejemplo para sus compañeros.`;
  }
  if (inc.tipo === 'leve') {
    const med = medidasLabel(inc).map((m) => m.charAt(0).toLowerCase() + m.slice(1));
    return `Le informamos que el día ${fecha}, ${nombre} incurrió en una falta leve${falta ? `: «${falta}»` : ''}.${med.length ? ` Como medida correctiva se aplicó: ${med.join('; ')}.` : ''} Le pedimos conversar en casa sobre lo ocurrido y reforzar el respeto a las normas de convivencia. Quedamos atentos para coordinar el apoyo que necesite.`;
  }
  return `Le informamos que el día ${fecha} se registró un hecho que involucra a ${nombre}, considerado ${inc.tipo === 'grave' ? 'falta grave' : 'falta muy grave'} según los Lineamientos para la gestión de la disciplina escolar${falta ? `: «${falta}»` : ''}. El caso fue informado a la Dirección de la institución educativa, que le comunicará las medidas que correspondan. Le invitamos a acercarse a la I.E. para conversar.`;
}
export function mensaje(inc, est, aula) {
  const m = inc.manual['msg_' + est.id];
  return typeof m === 'string' ? m : mensajeAuto(inc, est, aula);
}

// Para la descripción de la conducta en el informe de progreso
export function textoPeriodo(lista, est, desde, hasta, { anual = false } = {}) {
  const r = resumenEst(lista, est.id, desde, hasta);
  const partes = [];
  if (r.leves.length) {
    const tipos = [...new Set(r.leves.map((i) => faltaLabel(i).toLowerCase()).filter(Boolean))].slice(0, 2);
    partes.push(`${anual ? 'Durante el año' : 'En el periodo'} se registr${r.leves.length === 1 ? 'ó una falta leve' : `aron ${r.leves.length} faltas leves`}${tipos.length ? ` (${tipos.join('; ')})` : ''}, con las medidas correctivas correspondientes`);
  }
  if (r.graves.length) partes.push(`${r.graves.length === 1 ? 'se registró una falta grave, que' : `se registraron ${r.graves.length} faltas graves, que`} se comunic${r.graves.length === 1 ? 'ó' : 'aron'} a la Dirección`);
  let t = '';
  if (partes.length) {
    const informada = [...r.leves, ...r.graves].every((i) => i.familia.fecha);
    t = partes.join('; además, ') + (informada ? '. Se informó a la familia.' : '.');
    t = t.charAt(0).toUpperCase() + t.slice(1);
  }
  if (r.positivas.length) {
    const fr = [...new Set(r.positivas.map((i) => POSITIVAS.find((p) => p.id === i.falta)?.frase || i.faltaTxt).filter(Boolean))].slice(0, 2);
    if (fr.length) t += `${t ? ' ' : ''}Se destaca que ${fr.join(' y ')}.`;
  }
  return genero(t, est.sexo);
}

// ---------------------------------------------------------------- documentos
const nombres = (inc, aula) => inc.est.map((id) => aula.estudiantes.find((e) => e.id === id)).filter(Boolean);

export function modeloActa(inc, aula) {
  const ests = nombres(inc, aula);
  const positiva = inc.tipo === 'positiva';
  const b = [];
  b.push({ t: 'titulo', lineas: [positiva ? 'REGISTRO DE CONDUCTA POSITIVA' : 'REGISTRO DE INCIDENCIA'] });
  if (!positiva) b.push({ t: 'p', r: [It('Lineamientos para la gestión de la disciplina escolar en la Educación Básica (D.S. N.° 021-2026-MINEDU)')], align: 'c', despues: 3 });
  b.push({ t: 'tabla', anchos: [30, 70], cab: 0, bandas: true, filas: [
    [B('Institución educativa'), aula.ie || ''],
    [B('Aula'), CAL.aulaTexto(aula)],
    [B('Docente que registra'), aula.docente || ''],
    [B('Fecha y hora'), `${CAL.fechaTexto(inc.fecha, true)}${inc.hora ? `, ${inc.hora} h` : ''}`],
    [B('Lugar'), lugarLabel(inc)],
    [B(ests.length > 1 ? 'Estudiantes involucrados' : 'Estudiante'), ests.map((e) => nombreCompleto(e, 'nombres')).join('\n')],
  ] });
  if (positiva) {
    b.push({ t: 'h', texto: '1. Conducta positiva observada' });
    b.push({ t: 'p', r: [R(faltaLabel(inc))] });
    b.push({ t: 'h', texto: '2. Descripción' });
    b.push({ t: 'caja', r: [R(inc.hechos)], alto: 24 });
    b.push({ t: 'h', texto: '3. Comunicación a la familia' });
    b.push({ t: 'p', r: [R(inc.familia.fecha ? `${CAL.fechaTexto(inc.familia.fecha, true)} · ${MEDIOS.find((m) => m.id === inc.familia.medio)?.t || ''}` : 'Pendiente')] });
    b.push({ t: 'firmas', nombres: [[B('Docente'), R(aula.docente ? '\n' + aula.docente : '')], [B('Padre, madre o apoderado')]], antes: 22 });
    return { logo: aula.encabezado !== false, bloques: b };
  }
  b.push({ t: 'h', texto: '1. Tipo de falta' });
  b.push({ t: 'p', r: [R(`${marca(inc.tipo === 'leve')} Falta leve    ${marca(inc.tipo === 'grave')} Falta grave    ${marca(inc.tipo === 'muy_grave')} Falta muy grave`)], despues: 1 });
  b.push({ t: 'p', r: [B('Falta: '), R(faltaLabel(inc) || '________________________________')] });
  b.push({ t: 'h', texto: '2. Descripción objetiva de los hechos' });
  b.push({ t: 'caja', r: [R(inc.hechos)], alto: 20 });
  b.push({ t: 'p', r: [B('Testigos: '), R(inc.testigos || '—')] });
  b.push({ t: 'h', texto: '3. Acción inmediata del docente' });
  b.push({ t: 'caja', r: [R(inc.accion)], alto: 10 });
  b.push({ t: 'h', texto: '4. Versión del estudiante y, de ser el caso, de su familia' });
  b.push({ t: 'p', r: [It('Se escucha y se registra antes de decidir la medida.')], despues: 1 });
  b.push({ t: 'caja', r: [R(inc.version)], alto: 14 });
  if (inc.tipo === 'leve') {
    b.push({ t: 'h', texto: '5. Medida correctiva aplicada por el docente' });
    for (const m of MEDIDAS) b.push({ t: 'p', r: [R(`${marca(inc.medidas.includes(m.id))} ${m.t}`)], despues: .8, align: 'l' });
    if (inc.medidaTxt) b.push({ t: 'p', r: [B('Otra acción: '), R(inc.medidaTxt)] });
  } else {
    b.push({ t: 'h', texto: '5. Comunicación al director' });
    b.push({ t: 'p', r: [R(inc.director ? `Se informó al director el ${CAL.fechaTexto(inc.director, true)}, para que determine las medidas correspondientes.` : 'Pendiente (plazo máximo: 24 horas desde el hecho).')] });
    if (inc.medidaTxt) b.push({ t: 'p', r: [B('Acciones del docente: '), R(inc.medidaTxt)] });
  }
  b.push({ t: 'h', texto: '6. Comunicación a la familia' });
  b.push({ t: 'p', r: [R(inc.familia.fecha ? `${CAL.fechaTexto(inc.familia.fecha, true)} · ${MEDIOS.find((m) => m.id === inc.familia.medio)?.t || ''}` : 'Pendiente')] });
  b.push({ t: 'h', texto: '7. Compromisos y seguimiento' });
  b.push({ t: 'caja', r: [R(inc.compromisos)], alto: 11 });
  b.push({ t: 'firmas', nombres: [[B('Docente'), R(aula.docente ? '\n' + aula.docente : '')], [B(ests.length > 1 ? 'Estudiantes' : 'Estudiante')], [B('Padre, madre o apoderado')]], antes: 14 });
  return { logo: aula.encabezado !== false, bloques: b };
}

export function modeloComunicado(inc, est, aula) {
  const positiva = inc.tipo === 'positiva';
  const nombre = nombreCompleto(est, 'nombres');
  const fecha = inc.familia.fecha || CAL.hoyISO();
  const b = [];
  b.push({ t: 'titulo', lineas: [positiva ? 'FELICITACIÓN A LA FAMILIA' : 'COMUNICADO A LA FAMILIA'] });
  b.push({ t: 'p', r: [R(`${aula.ie ? aula.ie + ', ' : ''}${CAL.fechaTexto(fecha, true)}`)], align: 'l', antes: 3, despues: 4 });
  b.push({ t: 'p', r: [R('Señor(a) padre, madre o apoderado(a) de '), B(nombre), R(`, estudiante de ${CAL.aulaTexto(aula)}:`)], align: 'l', despues: 3 });
  b.push({ t: 'p', r: [R(mensaje(inc, est, aula))], despues: 3 });
  b.push({ t: 'p', r: [R('Atentamente,')], align: 'l' });
  b.push({ t: 'firmas', nombres: [null, [B('Docente'), R(aula.docente ? '\n' + aula.docente : '')], null], antes: 18 });
  b.push({ t: 'p', r: [R('- - - - - - - - - - - - - - - - - - - - - -  Cortar y devolver  - - - - - - - - - - - - - - - - - - - - - -')], align: 'c', antes: 12, despues: 3 });
  b.push({ t: 'p', r: [B('CARGO DE RECEPCIÓN')], align: 'c', despues: 2 });
  b.push({ t: 'p', r: [R(`Recibí el ${positiva ? 'comunicado de felicitación' : 'comunicado'} sobre ${nombre}, de ${CAL.aulaTexto(aula)}, de fecha ${CAL.fechaTexto(fecha, true)}.`)] });
  b.push({ t: 'firmas', nombres: [[B('Padre, madre o apoderado'), R('\nNombre y DNI:')], [B('Fecha')]], antes: 18 });
  return { logo: aula.encabezado !== false, bloques: b };
}

export function modeloRegistroAula(aula, lista, { desde, hasta, titulo }) {
  const l = lista.filter((i) => i.fecha >= desde && i.fecha <= hasta).sort((a, b) => (a.fecha < b.fecha ? -1 : a.fecha > b.fecha ? 1 : 0));
  const b = [];
  b.push({ t: 'titulo', lineas: ['REGISTRO DE INCIDENCIAS DEL AULA', titulo] });
  b.push({ t: 'p', r: [R([aula.ie, CAL.aulaTexto(aula), aula.docente ? `Docente: ${aula.docente}` : ''].filter(Boolean).join(' · '))], align: 'c', despues: 3 });
  if (!l.length) {
    b.push({ t: 'p', r: [It('No se registraron incidencias en este periodo.')], align: 'c' });
  } else {
    b.push({ t: 'tabla', anchos: [6, 11, 21, 26, 16, 10, 10], cab: 1, bandas: true, filas: [
      [{ texto: 'N.°', b: true, c: true }, { texto: 'Fecha', b: true, c: true }, B('Estudiante(s)'), B('Tipo y descripción'), B('Medida o acción'), { texto: 'Familia', b: true, c: true }, { texto: 'Director', b: true, c: true }],
      ...l.map((i, k) => [
        { texto: String(k + 1), c: true },
        { texto: CAL.fechaCorta(i.fecha) + '/' + i.fecha.slice(2, 4), c: true },
        nombres(i, aula).map((e) => nombreCompleto(e, 'apellidos')).join('\n'),
        [B(TIPO_LABEL[i.tipo] + ': '), R(faltaLabel(i))],
        i.tipo === 'leve' ? medidasLabel(i).join('; ') : i.tipo === 'positiva' ? 'Reconocimiento' : 'Derivado al director',
        { texto: i.familia.fecha ? CAL.fechaCorta(i.familia.fecha) : (esFalta(i) ? 'Pend.' : '—'), c: true },
        { texto: i.tipo === 'grave' || i.tipo === 'muy_grave' ? (i.director ? CAL.fechaCorta(i.director) : 'Pend.') : '—', c: true },
      ]),
    ] });
    const n = (t) => l.filter((i) => i.tipo === t).length;
    b.push({ t: 'p', r: [B('Total: '), R(`${n('leve')} faltas leves, ${n('grave')} graves, ${n('muy_grave')} muy graves y ${n('positiva')} conductas positivas. `), It('Familia y Director: fecha en que se les informó; Pend. = pendiente.')] });
  }
  b.push({ t: 'firmas', nombres: [[B('Docente'), R(aula.docente ? '\n' + aula.docente : '')], [B('Director(a)')]], antes: 18 });
  return { logo: aula.encabezado !== false, bloques: b };
}
