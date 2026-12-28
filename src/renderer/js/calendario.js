// Calendario del año escolar 2027 según la Norma Técnica que regula el año
// escolar 2027 (R.M. N.° 751-2026-MINEDU): num. 4.1, 5.3 y Anexo N.° 4.
// Las fechas se manejan como texto 'AAAA-MM-DD' y se calculan en UTC.
import { R, B, It } from './modelo.js';

export const ANIO = 2027;
export const MIN_LECTIVOS = 185;
export const MIN_GESTION = 22;

// Distribución del num. 5.3.1 (las DRE pueden adecuarla sin cambiar el número de semanas)
export const BLOQUES = [
  { id: 'g1', tipo: 'gestion', nombre: 'Primer bloque de semanas de gestión', ini: '2027-03-01', fin: '2027-03-05', semanas: 1 },
  { id: 'l1', tipo: 'lectiva', nombre: 'Primer bloque de semanas lectivas', ini: '2027-03-08', fin: '2027-07-23', semanas: 20 },
  { id: 'g2', tipo: 'gestion', nombre: 'Segundo bloque de semanas de gestión', ini: '2027-07-26', fin: '2027-08-06', semanas: 2 },
  { id: 'l2', tipo: 'lectiva', nombre: 'Segundo bloque de semanas lectivas', ini: '2027-08-09', fin: '2027-12-17', semanas: 19 },
  { id: 'g3', tipo: 'gestion', nombre: 'Tercer bloque de semanas de gestión', ini: '2027-12-20', fin: '2027-12-31', semanas: 2 },
];

// Los 16 feriados nacionales de 2027 (num. 5.3), con las fechas de la ley vigente.
export const FERIADOS = [
  { id: 'anio', f: '2027-01-01', t: 'Año Nuevo' },
  { id: 'jsanto', f: '2027-03-25', t: 'Jueves Santo' },
  { id: 'vsanto', f: '2027-03-26', t: 'Viernes Santo' },
  { id: 'trabajo', f: '2027-05-01', t: 'Día del Trabajo' },
  { id: 'arica', f: '2027-06-07', t: 'Batalla de Arica y Día de la Bandera' },
  { id: 'sanpedro', f: '2027-06-29', t: 'San Pedro y San Pablo' },
  { id: 'fap', f: '2027-07-23', t: 'Día de la Fuerza Aérea del Perú' },
  { id: 'patrias1', f: '2027-07-28', t: 'Fiestas Patrias' },
  { id: 'patrias2', f: '2027-07-29', t: 'Fiestas Patrias' },
  { id: 'junin', f: '2027-08-06', t: 'Batalla de Junín' },
  { id: 'rosa', f: '2027-08-30', t: 'Santa Rosa de Lima' },
  { id: 'angamos', f: '2027-10-08', t: 'Combate de Angamos' },
  { id: 'santos', f: '2027-11-01', t: 'Día de Todos los Santos' },
  { id: 'inmaculada', f: '2027-12-08', t: 'Inmaculada Concepción' },
  { id: 'ayacucho', f: '2027-12-09', t: 'Batalla de Ayacucho' },
  { id: 'navidad', f: '2027-12-25', t: 'Navidad' },
];

// Anexo N.° 4: Calendario Cívico (32 fechas)
export const CIVICO = [
  ['01-15', 'Batalla de Miraflores (Guerra del Pacífico)'],
  ['02-17', 'Natalicio de José Faustino Sánchez Carrión'],
  ['04-08', 'Aniversario del Sacrificio Heroico de Pedro Vilca Apaza'],
  ['04-08', 'Natalicio del Héroe Nacional Mayor EP Luis Alberto García Rojas'],
  ['04-15', 'Nacimiento del prócer Toribio Rodríguez de Mendoza'],
  ['05-11', 'Aniversario de la acción heroica de María Parado de Bellido'],
  ['05-12', 'Día del Prócer Toribio Rodríguez de Mendoza'],
  ['05-18', 'Sacrificio heroico de Túpac Amaru II y Micaela Bastidas'],
  ['05-21', 'El Combate de Iquique'],
  ['06-02', 'Día del Prócer Faustino Sánchez Carrión'],
  ['06-07', 'Aniversario de la Batalla de Arica y Día del Héroe Francisco Bolognesi'],
  ['06-12', 'Día del Prócer Toribio Rodríguez de Mendoza'],
  ['06-20', 'Aniversario del primer grito de Francisco de Zela'],
  ['06-29', 'Día del Sacrificio del Mártir José Olaya Balandra'],
  ['07-09', 'Día de las Batallas de Pucará, Marcavalle y Concepción'],
  ['07-10', 'Aniversario de la Batalla de Huamachuco'],
  ['07-15', 'Aniversario de la Muerte del coronel Leoncio Prado'],
  ['07-23', 'Día del héroe capitán FAP José Abelardo Quiñones'],
  ['07-24', 'Nacimiento del Libertador Simón Bolívar'],
  ['07-24', 'Día de los gloriosos hechos de armas de Zarumilla'],
  ['07-28', 'Día de la Proclamación de la Independencia del Perú'],
  ['08-06', 'Batalla de Junín'],
  ['08-27', 'Día de la Defensa Nacional'],
  ['08-28', 'Reincorporación de Tacna al seno de la Patria'],
  ['08-31', 'Día del Mariscal Ramón Castilla'],
  ['09-08', 'Aniversario del Desembarco de la Expedición Libertadora de San Martín en Paracas'],
  ['09-23', 'Día de la Aviación Nacional - Jorge Chávez'],
  ['10-05', 'Aniversario de la Acción Heroica de Daniel Alcides Carrión'],
  ['10-08', 'Día del Combate de Angamos'],
  ['11-04', 'Rebelión de Túpac Amaru II'],
  ['11-27', 'Batalla de Tarapacá y día de Andrés Avelino Cáceres'],
  ['12-09', 'Aniversario de la Batalla de Ayacucho'],
].map(([md, t]) => ({ f: `${ANIO}-${md}`, t }));

// Fechas que muchas II.EE. celebran (no forman parte del Anexo N.° 4); son opcionales
export const FRECUENTES = [
  { f: '2027-05-09', t: 'Día de la Madre (segundo domingo de mayo)' },
  { f: '2027-05-25', t: 'Día de la Educación Inicial' },
  { f: '2027-06-20', t: 'Día del Padre (tercer domingo de junio)' },
  { f: '2027-06-24', t: 'Día del Campesino' },
  { f: '2027-07-06', t: 'Día del Maestro' },
  { f: '2027-09-23', t: 'Día de la Primavera y de la Juventud' },
  { f: '2027-10-31', t: 'Día de la Canción Criolla' },
  { f: '2027-11-20', t: 'Día de los Derechos del Niño' },
];

export const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS_LETRA = ['D', 'L', 'M', 'M', 'J', 'V', 'S'];
const ROMANOS = ['I', 'II', 'III', 'IV', 'V', 'VI'];

// ---------------------------------------------------------------- fechas
const FECHA = /^(\d{4})-(\d{2})-(\d{2})$/;
export const esFecha = (s) => typeof s === 'string' && FECHA.test(s) && !Number.isNaN(Date.parse(s + 'T12:00:00Z'));
const aD = (s) => new Date(s + 'T12:00:00Z');
const aS = (d) => d.toISOString().slice(0, 10);
export const sumar = (s, n) => { const d = aD(s); d.setUTCDate(d.getUTCDate() + n); return aS(d); };
export const diaSemana = (s) => aD(s).getUTCDay(); // 0 = domingo
const esHabil = (s) => { const w = diaSemana(s); return w >= 1 && w <= 5; };
const lunesDe = (s) => sumar(s, -((diaSemana(s) + 6) % 7));
export function fechaCorta(s) {
  const m = FECHA.exec(s || '');
  return m ? `${m[3]}/${m[2]}` : '';
}
export function fechaTexto(s, conAnio = false) {
  const m = FECHA.exec(s || '');
  return m ? `${Number(m[3])} de ${MESES[Number(m[2]) - 1]}${conAnio ? ` de ${m[1]}` : ''}` : '';
}
const fechaMini = (s) => { const m = FECHA.exec(s || ''); return m ? `${Number(m[3])} ${MESES[Number(m[2]) - 1].slice(0, 3)}` : ''; };
export const hoyISO = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

// ---------------------------------------------------------------- configuración del aula
export function nuevaConfig() {
  return { periodos: 'bimestre', cortes: [], mover: {}, propios: [], bloques: {}, civico: true, frecuentes: false };
}
export function normalizarConfig(x) {
  const c = nuevaConfig();
  if (!x || typeof x !== 'object') return c;
  c.periodos = x.periodos === 'trimestre' ? 'trimestre' : 'bimestre';
  c.cortes = Array.isArray(x.cortes) ? x.cortes.filter(esFecha).slice(0, 3) : [];
  if (x.mover && typeof x.mover === 'object') for (const f of FERIADOS) if (esFecha(x.mover[f.id])) c.mover[f.id] = x.mover[f.id];
  c.propios = (Array.isArray(x.propios) ? x.propios : []).filter((p) => p && esFecha(p.f)).slice(0, 80).map((p) => ({
    id: /^[a-z0-9]{3,20}$/i.test(String(p.id || '')) ? String(p.id) : Math.random().toString(36).slice(2, 9),
    f: p.f, t: String(p.t || '').slice(0, 120), sinClases: !!p.sinClases,
  }));
  if (x.bloques && typeof x.bloques === 'object') {
    for (const b of BLOQUES) {
      const o = x.bloques[b.id];
      if (o && esFecha(o.ini) && esFecha(o.fin) && o.ini <= o.fin) c.bloques[b.id] = { ini: o.ini, fin: o.fin };
    }
  }
  c.civico = x.civico !== false;
  c.frecuentes = !!x.frecuentes;
  return c;
}
export const cfgDe = (aula) => normalizarConfig(aula?.calendario);

export function bloques(cfg) {
  return BLOQUES.map((b) => ({ ...b, ...(cfg.bloques[b.id] || {}), ajustado: !!cfg.bloques[b.id] }));
}
export function feriados(cfg) {
  return FERIADOS.map((f) => ({ ...f, f: cfg.mover[f.id] || f.f, movido: !!cfg.mover[f.id], original: f.f }));
}

// Mapa de cada día de marzo a diciembre
export function mapaDias(cfg) {
  const bl = bloques(cfg);
  const fer = new Map();
  for (const f of feriados(cfg)) fer.set(f.f, [...(fer.get(f.f) || []), f.t]);
  const propios = new Map();
  for (const p of cfg.propios) propios.set(p.f, [...(propios.get(p.f) || []), p]);
  const dias = new Map();
  for (let s = `${ANIO}-01-01`; s <= `${ANIO}-12-31`; s = sumar(s, 1)) {
    const b = bl.find((x) => s >= x.ini && s <= x.fin);
    const pr = propios.get(s) || [];
    const feriado = fer.get(s) || null;
    const sinClases = pr.some((p) => p.sinClases);
    const habil = esHabil(s);
    let tipo = 'fuera';
    if (b) tipo = b.tipo;
    let cuenta = '';
    if (habil && b && !feriado && !sinClases) cuenta = b.tipo; // día que cuenta como lectivo o de gestión
    dias.set(s, { s, habil, bloque: b?.id || '', tipo, feriado, propios: pr, sinClases, cuenta });
  }
  return dias;
}

// Semanas lectivas (de lunes a viernes) de cada bloque lectivo
function semanasLectivas(cfg, dias) {
  const out = [];
  for (const b of bloques(cfg).filter((x) => x.tipo === 'lectiva')) {
    for (let l = lunesDe(b.ini); l <= b.fin; l = sumar(l, 7)) {
      const habiles = [0, 1, 2, 3, 4].map((i) => sumar(l, i)).filter((d) => d >= b.ini && d <= b.fin);
      if (!habiles.length) continue;
      out.push({ lunes: l, ini: habiles[0], fin: habiles[habiles.length - 1], bloque: b.id, dias: habiles.filter((d) => dias.get(d)?.cuenta === 'lectiva').length });
    }
  }
  return out;
}

// Periodos de evaluación: bimestres (cada bloque lectivo en dos) o trimestres
export function periodos(cfg, dias = mapaDias(cfg)) {
  const sem = semanasLectivas(cfg, dias);
  if (!sem.length) return [];
  const n = cfg.periodos === 'trimestre' ? 3 : 4;
  const tipo = cfg.periodos === 'trimestre' ? 'trimestre' : 'bimestre';
  let grupos = [];
  let porCorte = false;
  const cortes = cfg.cortes.length === n - 1 ? [...cfg.cortes].sort() : null;
  if (cortes && cortes.every((c, i) => c >= sem[0].ini && c < sem[sem.length - 1].fin && (i === 0 || c > cortes[i - 1]))) {
    let k = 0;
    grupos = Array.from({ length: n }, () => []);
    for (const w of sem) {
      while (k < n - 1 && w.ini > cortes[k]) k++;
      grupos[k].push(w);
    }
    if (grupos.some((g) => !g.length)) grupos = []; else porCorte = true;
  }
  if (!grupos.length) {
    if (tipo === 'bimestre') {
      for (const id of ['l1', 'l2']) {
        const s = sem.filter((w) => w.bloque === id);
        const m = Math.ceil(s.length / 2);
        grupos.push(s.slice(0, m), s.slice(m));
      }
      if (grupos.some((g) => !g.length)) grupos = [];
    }
    if (!grupos.length) {
      const base = Math.floor(sem.length / n);
      let resto = sem.length % n;
      let i = 0;
      for (let k = 0; k < n; k++) {
        const t = base + (resto-- > 0 ? 1 : 0);
        grupos.push(sem.slice(i, i + t));
        i += t;
      }
    }
  }
  return grupos.map((g, k) => ({
    id: 'P' + (k + 1), n: k + 1, tipo,
    nombre: `${ROMANOS[k]} ${tipo}`,
    corto: ROMANOS[k],
    ini: g[0].ini, fin: g[g.length - 1].fin,
    semanas: g.length,
    dias: g.reduce((x, w) => x + w.dias, 0),
    porCorte,
  }));
}
export function periodosAula(aula) {
  return periodos(cfgDe(aula));
}
export function periodoDe(fecha, lista) {
  if (!esFecha(fecha)) return null;
  let p = lista.find((x) => fecha >= x.ini && fecha <= x.fin);
  if (!p) {
    // en vacaciones o semanas de gestión: el periodo que acaba de terminar
    const antes = lista.filter((x) => x.fin < fecha);
    p = antes[antes.length - 1] || null;
  }
  return p;
}

export function resumen(cfg) {
  const dias = mapaDias(cfg);
  let lectivos = 0, gestion = 0, feriadosLectivos = 0, perdidosPropios = 0;
  for (const d of dias.values()) {
    if (d.cuenta === 'lectiva') lectivos++;
    if (d.cuenta === 'gestion') gestion++;
    if (d.habil && d.tipo === 'lectiva' && d.feriado) feriadosLectivos++;
    if (d.habil && d.tipo === 'lectiva' && !d.feriado && d.sinClases) perdidosPropios++;
  }
  const bl = bloques(cfg);
  const semLect = semanasLectivas(cfg, dias).length;
  let semGest = 0;
  for (const b of bl.filter((x) => x.tipo === 'gestion')) semGest += contarSemanas(b.ini, b.fin);
  return { dias, lectivos, gestion, feriadosLectivos, perdidosPropios, semLect, semGest, periodos: periodos(cfg, dias), faltan: Math.max(0, MIN_LECTIVOS - lectivos) };
}

// Eventos (feriados, fechas cívicas, propias) entre dos fechas
export function eventos(cfg, desde, hasta) {
  const out = [];
  for (const f of feriados(cfg)) if (f.f >= desde && f.f <= hasta) out.push({ f: f.f, t: f.t, tipo: 'feriado' });
  for (const p of cfg.propios) if (p.f >= desde && p.f <= hasta) out.push({ f: p.f, t: p.t || 'Fecha de la I.E.', tipo: p.sinClases ? 'propio-feriado' : 'propio' });
  if (cfg.civico) for (const c of CIVICO) if (c.f >= desde && c.f <= hasta && !out.some((e) => e.f === c.f && e.t === c.t)) out.push({ f: c.f, t: c.t, tipo: 'civico' });
  if (cfg.frecuentes) for (const c of FRECUENTES) if (c.f >= desde && c.f <= hasta) out.push({ f: c.f, t: c.t, tipo: 'frecuente' });
  return out.sort((a, b) => (a.f < b.f ? -1 : a.f > b.f ? 1 : 0));
}
export function contarSemanas(ini, fin) {
  let n = 0;
  for (let l = lunesDe(ini); l <= fin; l = sumar(l, 7)) n++;
  return n;
}

// Semanas del año escolar (lectivas y de gestión), para la planificación
export function semanas(cfg, dias = mapaDias(cfg)) {
  const bl = bloques(cfg);
  const per = periodos(cfg, dias);
  const out = [];
  let nl = 0, ng = 0;
  const ini = bl.reduce((m, b) => (b.ini < m ? b.ini : m), bl[0].ini);
  const fin = bl.reduce((m, b) => (b.fin > m ? b.fin : m), bl[0].fin);
  for (let l = lunesDe(ini); l <= fin; l = sumar(l, 7)) {
    const habiles = [0, 1, 2, 3, 4].map((i) => sumar(l, i));
    const b = bl.find((x) => habiles.some((d) => d >= x.ini && d <= x.fin));
    const tipo = b ? b.tipo : 'vacaciones';
    const num = tipo === 'lectiva' ? String(++nl) : tipo === 'gestion' ? `G${++ng}` : '–';
    const dentro = b ? habiles.filter((d) => d >= b.ini && d <= b.fin) : habiles;
    const p = tipo === 'lectiva' ? per.find((x) => dentro[0] >= x.ini && dentro[0] <= x.fin) : null;
    out.push({
      num, tipo, ini: dentro[0], fin: dentro[dentro.length - 1], periodo: p,
      dias: dentro.filter((d) => dias.get(d)?.cuenta === tipo).length,
      eventos: eventos(cfg, l, sumar(l, 6)),
    });
  }
  return out;
}

// ---------------------------------------------------------------- documento
const COLOR = { gestion: 'C9DAF0', feriado: 'F4B6B6', propio: 'FFE08A', finde: 'E2E2E2', nada: 'FFFFFF' };

export function modeloCalendario(aula) {
  const cfg = cfgDe(aula);
  const r = resumen(cfg);
  const dias = r.dias;
  const bl = bloques(cfg);
  const per = r.periodos;
  const tipoP = cfg.periodos === 'trimestre' ? 'trimestres' : 'bimestres';
  const b = [];
  b.push({ t: 'titulo', lineas: [`CALENDARIZACIÓN DEL AÑO ESCOLAR ${ANIO}`] });
  const datos = [aula.ie, aulaTexto(aula), aula.docente ? `Docente: ${aula.docente}` : ''].filter(Boolean).join(' · ');
  if (datos) b.push({ t: 'p', r: [R(datos)], align: 'c', despues: 2 });
  b.push({ t: 'p', r: [It(`Elaborada según la Norma Técnica que regula el año escolar ${ANIO} (R.M. N.° 751-2026-MINEDU, num. 5.3): 39 semanas lectivas y 5 semanas de gestión, con un mínimo de ${MIN_LECTIVOS} días lectivos y ${MIN_GESTION} días de gestión.`)], despues: 2 });

  b.push({ t: 'h', texto: '1. Distribución de las semanas' });
  b.push({ t: 'tabla', anchos: [52, 18, 30], cab: 1, bandas: true, filas: [
    [B('Bloque'), { texto: 'Duración', b: true, c: true }, { texto: 'Fechas', b: true, c: true }],
    ...bl.map((x) => {
      const sem = contarSemanas(x.ini, x.fin);
      return [x.nombre + (x.ajustado ? ' (ajustado)' : ''), { texto: `${String(sem).padStart(2, '0')} semana${sem === 1 ? '' : 's'}`, c: true }, { texto: `Del ${fechaCorta(x.ini)} al ${fechaCorta(x.fin)}`, c: true }];
    }),
  ] });

  b.push({ t: 'h', texto: `2. Periodos de evaluación (${tipoP})` });
  b.push({ t: 'tabla', anchos: [28, 18, 18, 18, 18], cab: 1, bandas: true, filas: [
    [B('Periodo'), { texto: 'Inicio', b: true, c: true }, { texto: 'Término', b: true, c: true }, { texto: 'Semanas lectivas', b: true, c: true }, { texto: 'Días lectivos', b: true, c: true }],
    ...per.map((p) => [B(p.nombre.charAt(0).toUpperCase() + p.nombre.slice(1)), { texto: fechaCorta(p.ini), c: true }, { texto: fechaCorta(p.fin), c: true }, { texto: String(p.semanas), c: true }, { texto: String(p.dias), c: true }]),
    [B('Total'), '', '', { texto: String(r.semLect), c: true, b: true }, { texto: String(r.lectivos), c: true, b: true }],
  ] });

  b.push({ t: 'h', texto: '3. Resumen de días' });
  const ok = (v, min) => (v >= min ? `${v} (mínimo ${min}) ✓` : `${v} (mínimo ${min}): faltan ${min - v}`);
  b.push({ t: 'tabla', anchos: [60, 40], cab: 0, bandas: true, filas: [
    ['Días lectivos', { texto: ok(r.lectivos, MIN_LECTIVOS), b: true }],
    ['Días de gestión', { texto: ok(r.gestion, MIN_GESTION), b: true }],
    ['Feriados nacionales que caen en días lectivos', String(r.feriadosLectivos)],
    ...(cfg.propios.some((p) => p.sinClases) ? [['Días sin clases por feriados regionales o fiestas locales', String(r.perdidosPropios)]] : []),
  ] });
  if (r.faltan) b.push({ t: 'p', r: [B('Recuperación: '), R(`faltan ${r.faltan} día${r.faltan === 1 ? '' : 's'} lectivo${r.faltan === 1 ? '' : 's'} para el mínimo. La norma permite recuperarlos usando los fines de semana, previo acuerdo con los docentes y los padres de familia (num. 5.3).`)] });

  b.push({ t: 'h', texto: '4. Calendario anual' });
  const cab = [{ texto: 'Mes', b: true }, ...Array.from({ length: 31 }, (_, i) => ({ texto: String(i + 1), b: true }))];
  const filas = [cab];
  for (let m = 3; m <= 12; m++) {
    const fila = [{ texto: MESES[m - 1].charAt(0).toUpperCase() + MESES[m - 1].slice(1), b: true }];
    for (let d = 1; d <= 31; d++) {
      const s = `${ANIO}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const x = dias.get(s);
      if (!x) { fila.push({ texto: '', fondo: 'FFFFFF' }); continue; }
      const w = diaSemana(s);
      let fondo = COLOR.nada;
      if (!x.habil) fondo = COLOR.finde;
      else if (x.feriado) fondo = COLOR.feriado;
      else if (x.sinClases) fondo = COLOR.propio;
      else if (x.tipo === 'gestion' || x.tipo === 'fuera') fondo = COLOR.gestion;
      fila.push({ texto: DIAS_LETRA[w], fondo, b: !!x.feriado || x.sinClases });
    }
    filas.push(fila);
  }
  b.push({ t: 'tabla', chico: true, anchos: [9.5, ...Array(31).fill(90.5 / 31)], cab: 1, bandas: false, filas });
  b.push({ t: 'tabla', chico: true, anchos: [20, 20, 20, 20, 20], cab: 0, bandas: false, filas: [[
    { texto: 'Día lectivo', fondo: COLOR.nada, c: true },
    { texto: 'Gestión o vacaciones (sin clases)', fondo: COLOR.gestion, c: true },
    { texto: 'Feriado nacional', fondo: COLOR.feriado, c: true },
    { texto: 'Feriado regional o fiesta local', fondo: COLOR.propio, c: true },
    { texto: 'Sábado y domingo', fondo: COLOR.finde, c: true },
  ]] });
  b.push({ t: 'p', r: [It('Las semanas de gestión de julio y agosto son las vacaciones de medio año de los estudiantes.')], despues: 0 });

  b.push({ t: 'salto' });
  b.push({ t: 'h', texto: '5. Semanas del año escolar' });
  const ss = semanas(cfg, dias);
  b.push({ t: 'tabla', anchos: [7, 18, 12, 7, 10, 46], cab: 1, bandas: true, filas: [
    [{ texto: 'N.°', b: true, c: true }, { texto: 'Semana', b: true, c: true }, { texto: 'Tipo', b: true, c: true }, { texto: 'Días', b: true, c: true }, { texto: 'Periodo', b: true, c: true }, B('Feriados, fechas cívicas y de la I.E.')],
    ...ss.map((w) => [
      { texto: w.num, c: true, b: w.tipo === 'lectiva' },
      { texto: `${fechaCorta(w.ini)} al ${fechaCorta(w.fin)}`, c: true },
      { texto: w.tipo === 'lectiva' ? 'Lectiva' : w.tipo === 'gestion' ? 'Gestión' : 'Vacaciones', c: true, ...(w.tipo !== 'lectiva' ? { fondo: COLOR.gestion } : {}) },
      { texto: String(w.dias), c: true },
      { texto: w.periodo ? `${w.periodo.corto} ${cfg.periodos === 'trimestre' ? 'T' : 'B'}` : '', c: true },
      w.eventos.length ? w.eventos.map((e, i) => R(`${i ? '\n' : ''}${fechaMini(e.f)}: ${e.tipo === 'feriado' ? 'Feriado – ' : e.tipo === 'propio-feriado' ? 'Sin clases – ' : ''}${e.t}`, { b: e.tipo === 'feriado' || e.tipo === 'propio-feriado' })) : '',
    ]),
  ] });

  if (cfg.civico) {
    b.push({ t: 'h', texto: '6. Calendario cívico escolar (Anexo N.° 4 de la R.M. N.° 751-2026-MINEDU)' });
    const civ = CIVICO.filter((c) => c.f >= `${ANIO}-03-01`);
    const fuera = CIVICO.filter((c) => c.f < `${ANIO}-03-01`);
    b.push({ t: 'tabla', anchos: [20, 80], cab: 1, bandas: true, filas: [
      [{ texto: 'Fecha', b: true, c: true }, B('Fecha cívica')],
      ...civ.map((c) => [{ texto: fechaTexto(c.f), c: true }, c.t]),
    ] });
    if (fuera.length) b.push({ t: 'p', r: [It(`Antes del inicio de clases: ${fuera.map((c) => `${fechaTexto(c.f)}, ${c.t}`).join('; ')}.`)] });
  }
  const propias = [...cfg.propios].sort((x, y) => (x.f < y.f ? -1 : 1));
  if (propias.length || cfg.frecuentes) {
    b.push({ t: 'h', texto: `${cfg.civico ? 7 : 6}. Fechas de la institución educativa y de la comunidad` });
    const filasP = [
      ...propias.map((p) => ({ f: p.f, fila: [{ texto: fechaTexto(p.f), c: true }, p.t || 'Fecha de la I.E.', { texto: p.sinClases ? 'Sin clases' : 'Con clases', c: true }] })),
      ...(cfg.frecuentes ? FRECUENTES.map((c) => ({ f: c.f, fila: [{ texto: fechaTexto(c.f), c: true }, c.t, { texto: diaSemana(c.f) === 0 ? 'Domingo' : 'Con clases', c: true }] })) : []),
    ].sort((x, y) => (x.f < y.f ? -1 : x.f > y.f ? 1 : 0)).map((x) => x.fila);
    b.push({ t: 'tabla', anchos: [20, 60, 20], cab: 1, bandas: true, filas: [
      [{ texto: 'Fecha', b: true, c: true }, B('Actividad'), { texto: 'Clases', b: true, c: true }],
      ...filasP,
    ] });
  }
  return { logo: aula.encabezado !== false, bloques: b };
}

export function aulaTexto(aula) {
  const g = aula.nivel === 'inicial' ? `Inicial ${aula.grado} años` : `${aula.grado}.° grado de ${aula.nivel === 'primaria' ? 'Primaria' : 'Secundaria'}`;
  return `${g}${aula.seccion ? ` “${aula.seccion}”` : ''}`;
}
