// Informe pedagógico (Anexo N.° 1 de la R.M. N.° 751-2026-MINEDU)
// Para estudiantes en condición de discapacidad o con señales de alerta en el
// aprendizaje y desarrollo. El docente marca lo observado y el programa redacta;
// todo texto se puede cambiar a mano.
import { NIVELES, AREAS, AREAS_NIVEL, competencias, TPL_LOGRO, RASGOS } from './curriculo.js';
import { pick, cap, genero, joinY, joinClausulas, nombreCompleto } from './generator.js';
import { R, B, It, marca } from './modelo.js';

// ---------------------------------------------------------------- Observación por dimensiones (texto oficial)
export const DIMENSIONES = [
  { id: 'cog', nombre: 'Cognitiva', items: [
    { id: 'atencion', t: 'Mantiene la atención y concentración en actividades acordes a su edad.' },
    { id: 'instrucciones', t: 'Comprende instrucciones sencillas y sigue secuencias de trabajo.' },
    { id: 'retiene', t: 'Retiene información reciente y resuelve problemas cotidianos sencillos.' },
  ] },
  { id: 'com', nombre: 'Comunicación y Lenguaje', items: [
    { id: 'expresa', t: 'Se expresa oralmente de forma clara o utiliza otros medios (gestos, señas, pictogramas).' },
    { id: 'dialogo', t: 'Inicia y mantiene diálogos con sus pares y docentes.' },
  ] },
  { id: 'soc', nombre: 'Social', items: [
    { id: 'interactua', t: 'Interactúa positivamente con compañeros (juega, comparte, respeta turnos).' },
    { id: 'grupal', t: 'Participa con interés en actividades grupales.' },
  ] },
  { id: 'emo', nombre: 'Emocional', items: [
    { id: 'emociones', t: 'Expresa y regula sus emociones ante la frustración o cambios de rutina.' },
    { id: 'estimulos', t: 'Tolera estímulos del entorno (ruidos, luces, texturas) sin reacciones extremas.' },
  ] },
  { id: 'mot', nombre: 'Motriz y Autonomía', items: [
    { id: 'motriz', t: 'Se desplaza con coordinación y manipula útiles escolares con precisión.' },
    { id: 'autonomia', t: 'Es autónomo en hábitos básicos (higiene, alimentación, cuidado de sus cosas).' },
  ] },
];
export const INDICADORES = DIMENSIONES.flatMap((d) => d.items.map((it) => ({ ...it, dim: d.id, dimNombre: d.nombre })));
export const RESPUESTAS = [
  { v: 'S', l: 'Sí' },
  { v: 'AV', l: 'A veces' },
  { v: 'N', l: 'No' },
];

// Qué hace y cómo lo hace (descripción concreta según lo marcado)
const DESC_OBS = {
  atencion: {
    S: ['Se mantiene concentrad{o|a} hasta terminar las actividades propuestas.', 'Sigue la actividad con atención y la termina en el tiempo previsto.'],
    AV: ['Se concentra en actividades breves; en las más largas se distrae y necesita que se le recuerde la tarea.', 'Mantiene la atención por periodos cortos; con recordatorios del docente retoma la actividad.'],
    N: ['Se distrae con facilidad y suele dejar las actividades sin terminar, aun con apoyo.', 'Le cuesta mantener la atención más de unos minutos; cambia de actividad con frecuencia.'],
  },
  instrucciones: {
    S: ['Comprende las indicaciones y sigue los pasos de la actividad sin ayuda.', 'Sigue las instrucciones del docente y realiza los pasos en orden.'],
    AV: ['Comprende indicaciones cortas; cuando tienen varios pasos necesita que se le repitan o se le muestren.', 'Sigue instrucciones sencillas, pero se pierde en las secuencias largas si no se le guía paso a paso.'],
    N: ['Necesita que se le repitan las indicaciones de forma individual y con ejemplos para iniciar la actividad.', 'Aún no sigue instrucciones sin el acompañamiento directo del docente.'],
  },
  retiene: {
    S: ['Recuerda lo trabajado en clases anteriores y lo aplica para resolver situaciones sencillas.', 'Retiene la información reciente y la usa para resolver problemas cotidianos.'],
    AV: ['Recuerda parte de lo trabajado; con preguntas o pistas logra resolver problemas sencillos.', 'Con apoyo de material concreto o ejemplos, recupera lo aprendido y resuelve problemas sencillos.'],
    N: ['Olvida con facilidad lo trabajado recientemente y necesita apoyo constante para resolver problemas sencillos.', 'Le cuesta recordar lo aprendido en la sesión anterior, aun con pistas.'],
  },
  expresa: {
    S: ['Se expresa con claridad y se hace entender por sus compañeros y docentes.', 'Comunica sus ideas y necesidades de forma clara.'],
    AV: ['Se expresa con frases cortas; a veces se apoya en gestos para hacerse entender.', 'Comunica sus necesidades, aunque en ocasiones cuesta entenderle y se le debe preguntar de nuevo.'],
    N: ['Se comunica principalmente con gestos o señalando; le cuesta expresar sus ideas oralmente.', 'Su expresión oral es poco clara y necesita otros medios (gestos, imágenes) para comunicarse.'],
  },
  dialogo: {
    S: ['Inicia conversaciones con sus compañeros y responde con naturalidad al docente.', 'Mantiene diálogos con sus pares y docentes respetando turnos.'],
    AV: ['Responde cuando se le habla, pero pocas veces inicia una conversación.', 'Dialoga con algunos compañeros de confianza; con el docente responde con frases breves.'],
    N: ['Evita conversar con sus pares y docentes; responde con monosílabos o no responde.', 'Casi no inicia ni mantiene diálogos, aun en un ambiente de confianza.'],
  },
  interactua: {
    S: ['Juega y comparte con sus compañeros y respeta los turnos.', 'Se relaciona de forma positiva con sus compañeros: comparte materiales y respeta acuerdos.'],
    AV: ['Interactúa con algunos compañeros; en ocasiones le cuesta compartir o esperar su turno.', 'Se integra al juego con apoyo del docente; a veces surgen conflictos por los turnos.'],
    N: ['Prefiere jugar sol{o|a} y le cuesta compartir o respetar turnos.', 'Presenta dificultades para relacionarse con sus compañeros y requiere la mediación del docente.'],
  },
  grupal: {
    S: ['Participa con entusiasmo en los trabajos y juegos grupales.', 'Se integra a los equipos y aporta en las actividades grupales.'],
    AV: ['Participa en actividades grupales cuando el tema le interesa o se le asigna un rol concreto.', 'Se integra a los grupos, pero participa poco si no se le motiva.'],
    N: ['Evita las actividades grupales o se retira de ellas al poco tiempo.', 'Muestra poco interés en las actividades grupales y prefiere trabajar sol{o|a}.'],
  },
  emociones: {
    S: ['Expresa lo que siente y se calma con facilidad ante la frustración o los cambios.', 'Reconoce sus emociones y las maneja de forma adecuada para su edad.'],
    AV: ['Ante la frustración o los cambios de rutina se altera, pero se calma con apoyo del docente.', 'A veces reacciona con llanto o enojo ante los cambios; con acompañamiento logra regularse.'],
    N: ['Presenta reacciones intensas (llanto, enojo o aislamiento) ante la frustración o los cambios de rutina y le cuesta calmarse.', 'Le resulta difícil regular sus emociones; necesita acompañamiento cercano y tiempo para tranquilizarse.'],
  },
  estimulos: {
    S: ['Trabaja con normalidad aun con ruidos, luces o materiales de distintas texturas.', 'Tolera bien los estímulos del entorno.'],
    AV: ['Algunos ruidos fuertes o ambientes muy cargados le incomodan; se tapa los oídos o se distrae.', 'En ambientes ruidosos se inquieta, pero continúa la actividad con apoyo.'],
    N: ['Reacciona de forma intensa ante ruidos, luces o texturas (se tapa los oídos, se aleja o se altera).', 'Los estímulos del entorno le generan mucha incomodidad y le impiden continuar la actividad.'],
  },
  motriz: {
    S: ['Se desplaza con seguridad y usa el lápiz, las tijeras y otros útiles con precisión.', 'Muestra buena coordinación al moverse y al manipular sus útiles escolares.'],
    AV: ['Se desplaza sin dificultad, pero le cuesta usar con precisión el lápiz o las tijeras.', 'Su coordinación es adecuada en el patio; en tareas finas (recortar, trazar) necesita apoyo.'],
    N: ['Presenta dificultades de coordinación al desplazarse y al manipular sus útiles escolares.', 'Le cuesta sujetar el lápiz y realizar trazos o recortes, aun con apoyo.'],
  },
  autonomia: {
    S: ['Es autónom{o|a} en su aseo, alimentación y en el cuidado de sus cosas.', 'Realiza sus hábitos básicos sin ayuda.'],
    AV: ['Realiza algunos hábitos básicos sol{o|a}; en otros (aseo, orden de sus cosas) necesita recordatorios.', 'Con recordatorios del docente cuida sus pertenencias y realiza sus hábitos de higiene.'],
    N: ['Necesita ayuda para su aseo, su alimentación o el cuidado de sus cosas.', 'Depende del adulto para realizar sus hábitos básicos.'],
  },
};
// Fortaleza breve de cada indicador marcado con «Sí» (para las conclusiones)
const FUERTE = {
  atencion: 'mantiene la atención en las actividades',
  instrucciones: 'comprende y sigue instrucciones',
  retiene: 'recuerda lo aprendido y lo aplica',
  expresa: 'se expresa con claridad',
  dialogo: 'dialoga con sus pares y docentes',
  interactua: 'se relaciona positivamente con sus compañeros',
  grupal: 'participa con interés en actividades grupales',
  emociones: 'expresa y regula sus emociones',
  estimulos: 'tolera los estímulos del entorno',
  motriz: 'tiene buena coordinación motriz',
  autonomia: 'es autónom{o|a} en sus hábitos básicos',
};

export const ESTILOS = [
  { id: 'visual', l: 'Visual', t: 'viendo imágenes, láminas o demostraciones' },
  { id: 'auditivo', l: 'Auditiva', t: 'escuchando explicaciones, cuentos o canciones' },
  { id: 'manipulativo', l: 'Manipulativa', t: 'manipulando material concreto' },
];

// ---------------------------------------------------------------- Barreras educativas (2.2)
export const TIPOS_BARRERA = [
  { id: 'acc', nombre: 'Accesibilidad', ej: '(Espacios físicos limitados, exceso de estímulos visuales/auditivos, falta de sistemas comunicativos, mobiliario, etc.)', ops: [
    { id: 'espacio', l: 'Espacios físicos limitados', t: 'espacios físicos limitados o de difícil desplazamiento' },
    { id: 'estimulos', l: 'Exceso de estímulos', t: 'exceso de estímulos visuales o auditivos en el aula' },
    { id: 'comunicacion', l: 'Sin sistemas de comunicación alternativos', t: 'falta de sistemas de comunicación alternativos (pictogramas, señas)' },
    { id: 'mobiliario', l: 'Mobiliario inadecuado', t: 'mobiliario que no se adecúa a sus necesidades' },
    { id: 'ubicacion', l: 'Ubicación que le dificulta ver o escuchar', t: 'una ubicación en el aula que le dificulta ver o escuchar' },
  ] },
  { id: 'act', nombre: 'Actitudinal', ej: '(Bajas expectativas, uso de etiquetas limitantes, dificultad de los pares para mostrar empatía, etc.)', ops: [
    { id: 'expectativas', l: 'Bajas expectativas', t: 'bajas expectativas sobre lo que puede lograr' },
    { id: 'etiquetas', l: 'Etiquetas limitantes', t: 'uso de etiquetas o apodos que limitan su participación' },
    { id: 'empatia', l: 'Poca empatía de sus compañeros', t: 'dificultad de sus compañeros para mostrar empatía' },
    { id: 'sobreproteccion', l: 'Sobreprotección', t: 'sobreprotección que limita su autonomía' },
  ] },
  { id: 'cur', nombre: 'Curricular y didáctica', ej: '(Metodología poco flexible, evaluaciones rígidas, material de lectura complejo o sin apoyo visual, etc.)', ops: [
    { id: 'metodologia', l: 'Metodología poco flexible', t: 'metodología poco flexible, igual para todos' },
    { id: 'evaluacion', l: 'Evaluaciones rígidas', t: 'evaluaciones rígidas que no consideran otras formas de responder' },
    { id: 'lectura', l: 'Material complejo o sin apoyo visual', t: 'material de lectura complejo o sin apoyo visual' },
    { id: 'ritmo', l: 'No se considera su ritmo', t: 'actividades que no consideran su ritmo de aprendizaje' },
    { id: 'lengua', l: 'Materiales solo en castellano', t: 'materiales y explicaciones solo en castellano, distinto a su lengua materna' },
  ] },
  { id: 'org', nombre: 'Organizacional', ej: '(Tiempo de clase muy rígido, falta de espacios o pautas para el descanso, transiciones bruscas, etc.)', ops: [
    { id: 'tiempo', l: 'Tiempo de clase rígido', t: 'tiempo de clase muy rígido' },
    { id: 'descanso', l: 'Sin pautas para el descanso', t: 'falta de espacios o pautas para el descanso' },
    { id: 'transiciones', l: 'Transiciones bruscas', t: 'transiciones bruscas entre actividades' },
    { id: 'numerosa', l: 'Aula numerosa', t: 'aula numerosa que limita la atención individual' },
    { id: 'coordinacion', l: 'Poca coordinación con servicios de apoyo', t: 'poca coordinación con los servicios de apoyo (SAANEE, psicología)' },
  ] },
];

// ---------------------------------------------------------------- Contexto familiar
export const EXPECTATIVAS = [
  { v: 'altas', l: 'Altas', t: 'La familia tiene altas expectativas sobre su aprendizaje' },
  { v: 'positivas', l: 'Positivas', t: 'La familia tiene expectativas positivas sobre su aprendizaje' },
  { v: 'pocas', l: 'Pocas', t: 'La familia muestra pocas expectativas sobre su aprendizaje' },
  { v: 'desconoce', l: 'Aún no conoce sus necesidades', t: 'La familia aún no conoce bien sus necesidades de aprendizaje' },
];
export const PARTICIPACION = [
  { v: 'S', l: 'Siempre', t: 'participa siempre en las actividades y reuniones de la I.E.' },
  { v: 'O', l: 'Ocasionalmente', t: 'participa ocasionalmente en las actividades y reuniones de la I.E.' },
  { v: 'C', l: 'Casi nunca', t: 'casi nunca participa en las actividades y reuniones de la I.E.' },
];
export const REDES = [
  { id: 'padres', l: 'Padres', t: 'sus padres' },
  { id: 'abuelos', l: 'Abuelos u otros familiares', t: 'sus abuelos u otros familiares' },
  { id: 'hermanos', l: 'Hermanos mayores', t: 'sus hermanos mayores' },
  { id: 'comunidad', l: 'Comunidad o vecinos', t: 'la comunidad y sus vecinos' },
  { id: 'salud', l: 'Centro de salud', t: 'el establecimiento de salud de la zona' },
  { id: 'programas', l: 'Programas sociales o DEMUNA', t: 'programas sociales o la DEMUNA' },
];

// ---------------------------------------------------------------- Ajustes razonables (4.1)
export const AJUSTES = [
  { id: 'pres', nombre: 'En la presentación de la información y materiales:', ej: '(Ej. Uso de pictogramas, instrucciones cortas y divididas por pasos, material concreto).', ops: [
    { id: 'pictogramas', l: 'Pictogramas e imágenes', t: 'usar pictogramas, imágenes y organizadores visuales' },
    { id: 'pasos', l: 'Instrucciones cortas por pasos', t: 'dar instrucciones cortas y divididas por pasos' },
    { id: 'concreto', l: 'Material concreto', t: 'trabajar con material concreto y manipulable' },
    { id: 'letra', l: 'Textos breves con apoyo visual', t: 'presentar textos breves, con letra grande y apoyo visual' },
    { id: 'verificar', l: 'Verificar que comprendió', t: 'repetir las indicaciones y verificar que las haya comprendido' },
    { id: 'lengua', l: 'Usar su lengua materna', t: 'apoyarse en su lengua materna' },
  ] },
  { id: 'part', nombre: 'En la forma de participación y evaluación:', ej: '(Ej. Permitir respuestas orales o gráficas, otorgar tiempo adicional, dosificar la cantidad de ejercicios).', ops: [
    { id: 'oral', l: 'Respuestas orales o gráficas', t: 'permitir respuestas orales o gráficas' },
    { id: 'tiempo', l: 'Tiempo adicional', t: 'otorgar tiempo adicional' },
    { id: 'dosificar', l: 'Dosificar los ejercicios', t: 'dosificar la cantidad de ejercicios' },
    { id: 'guiadas', l: 'Preguntas guiadas', t: 'evaluar con apoyo y preguntas guiadas' },
    { id: 'tutor', l: 'Compañero tutor', t: 'trabajar en pares con un compañero tutor' },
    { id: 'progreso', l: 'Valorar su propio avance', t: 'valorar su avance respecto a sí mism{o|a}' },
  ] },
  { id: 'ent', nombre: 'En el entorno y organización del aula:', ej: '(Ej. Ubicarlo cerca del docente y lejos de distractores, anticipar cambios de actividad, establecer pausas activas).', ops: [
    { id: 'cerca', l: 'Cerca del docente', t: 'ubicarl{o|a} cerca del docente y lejos de distractores' },
    { id: 'anticipar', l: 'Anticipar los cambios', t: 'anticipar los cambios de actividad' },
    { id: 'pausas', l: 'Pausas activas', t: 'establecer pausas activas' },
    { id: 'rutinas', l: 'Rutinas visibles', t: 'mantener rutinas visibles (horario con imágenes)' },
    { id: 'calma', l: 'Espacio para calmarse', t: 'contar con un espacio tranquilo para que se calme' },
    { id: 'ruido', l: 'Reducir ruidos', t: 'reducir ruidos y estímulos visuales innecesarios' },
  ] },
];
// Ajustes que se sugieren según lo observado (cuando un indicador no se cumple)
const SUGERIR_AJUSTES = {
  atencion: ['pres:pasos', 'ent:cerca', 'ent:pausas', 'part:dosificar'],
  instrucciones: ['pres:pasos', 'pres:verificar', 'pres:pictogramas'],
  retiene: ['pres:concreto', 'part:guiadas'],
  expresa: ['pres:pictogramas', 'part:oral'],
  dialogo: ['part:tutor'],
  interactua: ['part:tutor', 'ent:anticipar'],
  grupal: ['part:tutor'],
  emociones: ['ent:anticipar', 'ent:calma', 'ent:rutinas'],
  estimulos: ['ent:ruido', 'ent:calma'],
  motriz: ['pres:concreto', 'part:tiempo'],
  autonomia: ['ent:rutinas'],
};

// ---------------------------------------------------------------- Derivación y compromisos (4.2)
export const DERIVACION = [
  { id: 'medica', l: 'Evaluación médica / Neuropediatría' },
  { id: 'psicologia', l: 'Psicología' },
  { id: 'terapia', l: 'Terapia de lenguaje / ocupacional' },
  { id: 'social', l: 'Trabajo Social / DEMUNA' },
  { id: 'no', l: 'No requiere por el momento.' },
];
export const COMPROMISOS = [
  { id: 'reuniones', l: 'Asistir a reuniones de seguimiento', t: 'asistir a las reuniones de seguimiento con el docente' },
  { id: 'casa', l: 'Acompañar en casa', t: 'acompañar las actividades en casa según las indicaciones del docente' },
  { id: 'evaluaciones', l: 'Realizar las evaluaciones sugeridas', t: 'realizar las evaluaciones o terapias sugeridas y compartir los resultados con la I.E.' },
  { id: 'comunicacion', l: 'Comunicación permanente', t: 'mantener comunicación permanente con el docente' },
  { id: 'asistencia', l: 'Asegurar la asistencia', t: 'asegurar su asistencia y puntualidad' },
  { id: 'rutinas', l: 'Rutinas en casa', t: 'mantener en casa rutinas de estudio, sueño y alimentación' },
];

// Desafíos por área (2.3), cuando el estudiante está en proceso o en inicio
const DESAFIO_AREA = {
  MAT: 'Resolver problemas de manera autónoma y explicar cómo lo hizo; necesita material concreto y ejemplos paso a paso.',
  COM: 'Comprender lo que lee o escucha y expresar sus ideas de forma oral y escrita; necesita textos sencillos con apoyo visual.',
  PS: 'Convivir siguiendo acuerdos y comprender su historia y su entorno; necesita ejemplos cercanos a su realidad.',
  CYT: 'Indagar y explicar fenómenos de su entorno; necesita experimentar con material concreto y guías sencillas.',
  ING: 'Comprender y usar expresiones básicas en inglés; necesita apoyo visual y repetición.',
  ART: 'Expresar sus ideas mediante los lenguajes artísticos con autonomía; necesita modelos y acompañamiento.',
  EF: 'Coordinar sus movimientos y participar en juegos con reglas; necesita actividades graduadas.',
  REL: 'Reconocer y vivir los valores trabajados en el área; necesita ejemplos de su vida diaria.',
  DPCC: 'Reflexionar sobre sí mism{o|a} y convivir de forma democrática; necesita espacios de diálogo guiado.',
  CCSS: 'Interpretar procesos históricos y del espacio geográfico; necesita organizadores visuales y fuentes sencillas.',
  EPT: 'Desarrollar proyectos de emprendimiento con autonomía; necesita tareas divididas por pasos.',
  CAS: 'Comunicarse en castellano como segunda lengua; necesita apoyo de su lengua materna y material visual.',
  PSI: 'Explorar sus posibilidades de movimiento con seguridad; necesita juego libre y acompañamiento.',
};

// ---------------------------------------------------------------- Crear y sugerir
const hoy = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

// Datos de la ficha de trayectoria que sirven de base (del mismo año o del año anterior)
export function baseDesde(estFicha, aulaFicha) {
  if (!estFicha || !aulaFicha) return null;
  return {
    nivel: aulaFicha.nivel, grado: String(aulaFicha.grado), anio: aulaFicha.anio,
    logros: { ...(estFicha.logros || {}) },
    rasgos: [...(estFicha.rasgos || [])],
    necesidades: [...(estFicha.necesidades || [])],
    barreras: [...(estFicha.barreras || [])],
    participa: estFicha.participa || '',
  };
}

export function sugerirCompetencias(est, base) {
  if (!base) return [];
  const ciclo = NIVELES[base.nivel].ciclo(Number(base.grado));
  const orden = AREAS_NIVEL[base.nivel].map(([id]) => id);
  const filas = [];
  for (const nivelLogro of ['C', 'B']) {
    for (const id of orden) {
      if (base.logros[id] !== nivelLogro) continue;
      const comp = pick(competencias(id, ciclo), `${est.id}|inf|${id}|c`) || '';
      let logra = pick(TPL_LOGRO[nivelLogro], `${est.id}|inf|${id}|t`).replace('{C}', cap(comp)).replace('{c}', comp);
      if (base.nivel === 'inicial') logra = logra.replace('para el grado', 'para su edad');
      filas.push({ area: id, logra: genero(logra, est.sexo), desafio: genero(DESAFIO_AREA[id] || 'Lograr la competencia de manera autónoma; necesita acompañamiento y material concreto.', est.sexo) });
    }
  }
  return filas.slice(0, 5);
}

export function nuevoInforme(est, base) {
  const redes = [];
  const inf = {
    creado: new Date().toISOString(),
    fecha: hoy(),
    edadAnios: String(est.edad ?? '').replace(/\D/g, ''),
    edadMeses: '',
    motivo: '', diagnostico: '', diagnosticoDetalle: '',
    estilo: [],
    obs: {},
    barreras: { acc: [], act: [], cur: [], org: [] },
    expectativas: '', participacion: base?.participa || '', redes,
    competencias: sugerirCompetencias(est, base),
    ajustes: { pres: [], part: [], ent: [] },
    pep: '', fechaPep: '',
    derivacion: [],
    compromisos: [],
    base,
    manual: {}, var: {},
  };
  // Lo que ya se marcó en la ficha de trayectoria y corresponde al entorno
  if (base?.barreras?.includes('lengua')) { inf.barreras.cur.push('lengua'); inf.ajustes.pres.push('lengua'); }
  if (base?.barreras?.includes('ritmo')) inf.barreras.cur.push('ritmo');
  return inf;
}

// Deja el informe con la forma esperada (informes guardados antes o recibidos en un archivo)
export function normalizarInforme(x, est) {
  const base = nuevoInforme(est, null);
  if (!x || typeof x !== 'object') return base;
  const txt = (v, max = 3000) => (typeof v === 'string' ? v.slice(0, max) : '');
  const ids = (v, lista) => (Array.isArray(v) ? v.filter((k) => lista.some((o) => (o.id || o.v) === k)) : []);
  const uno = (v, lista) => (lista.some((o) => (o.v || o.id) === v) ? v : '');
  const mapa = (v, ok) => {
    const o = {};
    if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k, val] of Object.entries(v)) if (ok(k, val)) o[k] = typeof val === 'string' ? val.slice(0, 3000) : val;
    return o;
  };
  const fecha = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(v || '') ? v : '');
  return {
    ...base,
    creado: txt(x.creado, 40) || base.creado,
    fecha: fecha(x.fecha) || base.fecha,
    edadAnios: txt(x.edadAnios, 2).replace(/\D/g, ''),
    edadMeses: txt(x.edadMeses, 2).replace(/\D/g, ''),
    motivo: ['seguimiento', 'deteccion'].includes(x.motivo) ? x.motivo : '',
    diagnostico: ['si', 'no', 'proceso'].includes(x.diagnostico) ? x.diagnostico : '',
    diagnosticoDetalle: txt(x.diagnosticoDetalle, 120),
    estilo: ids(x.estilo, ESTILOS),
    obs: mapa(x.obs, (k, v) => INDICADORES.some((i) => i.id === k) && RESPUESTAS.some((r) => r.v === v)),
    barreras: Object.fromEntries(TIPOS_BARRERA.map((t) => [t.id, ids(x.barreras?.[t.id], t.ops)])),
    expectativas: uno(x.expectativas, EXPECTATIVAS),
    participacion: uno(x.participacion, PARTICIPACION),
    redes: ids(x.redes, REDES),
    competencias: Array.isArray(x.competencias) ? x.competencias.slice(0, 12).filter((c) => c && typeof c === 'object')
      .map((c) => ({ area: AREAS[c.area] ? c.area : '', logra: txt(c.logra, 1000), desafio: txt(c.desafio, 1000) })) : [],
    ajustes: Object.fromEntries(AJUSTES.map((g) => [g.id, ids(x.ajustes?.[g.id], g.ops)])),
    pep: ['si', 'dua'].includes(x.pep) ? x.pep : '',
    fechaPep: fecha(x.fechaPep),
    derivacion: ids(x.derivacion, DERIVACION),
    compromisos: ids(x.compromisos, COMPROMISOS),
    base: x.base && typeof x.base === 'object' && NIVELES[x.base.nivel] ? {
      nivel: x.base.nivel, grado: txt(String(x.base.grado ?? ''), 2), anio: txt(String(x.base.anio ?? ''), 4),
      logros: mapa(x.base.logros, (k, v) => AREAS[k] && ['AD', 'A', 'B', 'C'].includes(v)),
      rasgos: ids(x.base.rasgos, RASGOS), necesidades: Array.isArray(x.base.necesidades) ? x.base.necesidades.filter((v) => typeof v === 'string').slice(0, 20) : [],
      barreras: Array.isArray(x.base.barreras) ? x.base.barreras.filter((v) => typeof v === 'string').slice(0, 20) : [],
      participa: ['S', 'O', 'C'].includes(x.base.participa) ? x.base.participa : '',
    } : null,
    manual: mapa(x.manual, (k, v) => typeof v === 'string' && k.length < 40),
    var: mapa(x.var, (k, v) => Number.isInteger(v) && v >= 0 && v < 1000),
  };
}

// Agrega los ajustes que corresponden a lo observado (sin quitar los ya elegidos)
export function sugerirAjustes(inf) {
  let n = 0;
  for (const [id, lista] of Object.entries(SUGERIR_AJUSTES)) {
    if (!inf.obs[id] || inf.obs[id] === 'S') continue;
    for (const par of lista) {
      const [g, op] = par.split(':');
      if (!inf.ajustes[g].includes(op)) { inf.ajustes[g].push(op); n++; }
    }
  }
  return n;
}

// ---------------------------------------------------------------- Textos automáticos
const kk = (est, inf, campo) => `${est.id}|inf|${campo}|${(inf.var && inf.var[campo]) || 0}`;
const frase = (lista) => (lista.length ? cap(joinY(lista)) + '.' : '');

function autoFortalezas(est, inf) {
  const partes = [];
  const rasgos = (inf.base?.rasgos || []).map((id) => {
    const r = RASGOS.find((x) => x.id === id);
    return r ? (inf.base.nivel === 'inicial' && r.ti ? r.ti : r.t) : '';
  }).filter(Boolean);
  if (rasgos.length) partes.push(cap(joinClausulas(rasgos.slice(0, 4))) + '.');
  const estilos = ESTILOS.filter((x) => inf.estilo.includes(x.id)).map((x) => x.t);
  if (estilos.length) partes.push(`Aprende mejor ${joinY(estilos)}.`);
  const fuertes = INDICADORES.filter((x) => inf.obs[x.id] === 'S').map((x) => FUERTE[x.id]);
  if (fuertes.length) partes.push(`En el aula ${joinClausulas(fuertes.slice(0, 3))}.`);
  if (!partes.length) partes.push('Muestra disposición para aprender cuando las actividades son concretas y cercanas a su realidad.');
  return partes.join(' ');
}

function autoObs(est, inf, id) {
  const v = inf.obs[id];
  if (!v) return '';
  return pick(DESC_OBS[id][v], kk(est, inf, 'obs_' + id));
}

function autoBarrera(inf, tipo) {
  const t = TIPOS_BARRERA.find((x) => x.id === tipo);
  const sel = t.ops.filter((o) => inf.barreras[tipo].includes(o.id)).map((o) => o.t);
  if (!sel.length) return 'No se identifican.';
  return `Se identifica${sel.length > 1 ? 'n' : ''} ${joinY(sel)}.`;
}

function autoFamilia(inf) {
  const e = EXPECTATIVAS.find((x) => x.v === inf.expectativas);
  const p = PARTICIPACION.find((x) => x.v === inf.participacion);
  const partes = [];
  if (e && p) partes.push(`${e.t} y ${p.t}`);
  else if (e) partes.push(`${e.t}.`);
  else if (p) partes.push(`La familia ${p.t}`);
  const redes = REDES.filter((r) => inf.redes.includes(r.id)).map((r) => r.t);
  if (redes.length) partes.push(`Cuenta con el apoyo de ${joinY(redes)}.`);
  return partes.join(' ');
}

const DIM_NOMBRE = { cog: 'cognitiva', com: 'de comunicación y lenguaje', soc: 'social', emo: 'emocional', mot: 'motriz y de autonomía' };
function autoConclusiones(est, inf) {
  const partes = [];
  const fuertes = INDICADORES.filter((x) => inf.obs[x.id] === 'S').map((x) => FUERTE[x.id]);
  const rasgos = (inf.base?.rasgos || []).map((id) => RASGOS.find((x) => x.id === id)?.t).filter(Boolean);
  const f = fuertes.length ? fuertes.slice(0, 3) : rasgos.slice(0, 2);
  partes.push(f.length
    ? `Entre sus principales fortalezas destaca que ${joinClausulas(f)}, lo que favorece su aprendizaje.`
    : 'Muestra disposición para aprender cuando cuenta con apoyos y actividades concretas.');
  const dims = DIMENSIONES.filter((d) => d.items.some((it) => inf.obs[it.id] === 'N' || inf.obs[it.id] === 'AV')).map((d) => DIM_NOMBRE[d.id]);
  if (dims.length) partes.push(`Requiere apoyos principalmente en ${dims.length > 1 ? 'las dimensiones' : 'la dimensión'} ${joinY(dims)}.`);
  const bar = TIPOS_BARRERA.flatMap((t) => t.ops.filter((o) => inf.barreras[t.id].includes(o.id)).map((o) => o.t));
  partes.push(bar.length
    ? `Las barreras prioritarias que se deben eliminar o reducir son: ${joinY(bar.slice(0, 3))}.`
    : 'Por ahora no se identifican barreras significativas en el entorno; se recomienda continuar la observación.');
  return partes.join(' ');
}

function autoAjuste(inf, g) {
  const grupo = AJUSTES.find((x) => x.id === g);
  return frase(grupo.ops.filter((o) => inf.ajustes[g].includes(o.id)).map((o) => o.t));
}

function autoCompromisos(inf) {
  const l = COMPROMISOS.filter((c) => inf.compromisos.includes(c.id)).map((c) => c.t);
  return l.length ? `La familia se compromete a ${joinY(l)}.` : '';
}

export function textoAuto(est, inf, campo) {
  let t = '';
  if (campo === 'fortalezas') t = autoFortalezas(est, inf);
  else if (campo.startsWith('obs_')) t = autoObs(est, inf, campo.slice(4));
  else if (campo.startsWith('bar_')) t = autoBarrera(inf, campo.slice(4));
  else if (campo === 'familia') t = autoFamilia(inf);
  else if (campo === 'conclusiones') t = autoConclusiones(est, inf);
  else if (campo.startsWith('aj_')) t = autoAjuste(inf, campo.slice(3));
  else if (campo === 'compromisos') t = autoCompromisos(inf);
  return genero(t, est.sexo);
}
export function textoInforme(est, inf, campo) {
  if (inf.manual && typeof inf.manual[campo] === 'string') return inf.manual[campo];
  return textoAuto(est, inf, campo);
}

// Qué falta para que el informe esté completo
export function faltaInforme(inf) {
  const f = [];
  if (!inf.motivo) f.push('motivo del informe');
  if (!inf.diagnostico) f.push('diagnóstico');
  const sin = INDICADORES.filter((x) => !inf.obs[x.id]).length;
  if (sin) f.push(`${sin} indicador${sin === 1 ? '' : 'es'} sin marcar`);
  if (!inf.pep) f.push('elaboración del PEP');
  return f;
}

// ---------------------------------------------------------------- Documento (modelo)
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
export function fechaLarga(iso) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  if (!m) return '____ de ______________ de 202__';
  return `${Number(m[3])} de ${MESES[Number(m[2]) - 1]} de ${m[1]}`;
}
const fechaCorta = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '______';
};

export function modeloInforme(est, aula) {
  const inf = est.informe;
  const T = (c) => textoInforme(est, inf, c);
  const nivel = aula.nivel;
  const gradoTxt = nivel === 'inicial' ? `${aula.grado} años` : `${aula.grado}.° grado`;
  const b = [];
  b.push({ t: 'titulo', lineas: ['ANEXO N° 1', 'INFORME PEDAGÓGICO'] });
  b.push({ t: 'p', r: [It('(Para estudiantes en condición de discapacidad o con señales de alerta en el aprendizaje y desarrollo)')], despues: 3 });

  // I. Datos informativos
  b.push({ t: 'h', texto: 'I. DATOS INFORMATIVOS DEL ESTUDIANTE' });
  b.push({ t: 'tabla', anchos: [33, 67], cab: 1, bandas: true, filas: [
    [B('Campo'), B('Información')],
    [[B('Nombre y apellidos del estudiante:')], nombreCompleto(est, 'nombres')],
    [[B('Edad: '), R(`${inf.edadAnios || '______'} años ${inf.edadMeses || '______'} meses`)],
      [B('Nivel: '), R(`Inicial ${marca(nivel === 'inicial')} Primaria ${marca(nivel === 'primaria')} Secundaria ${marca(nivel === 'secundaria')}`)]],
    [[B('Grado / Edad: '), R(gradoTxt)], [B('Sección o aula: '), R(aula.seccion || '')]],
    [[B('Docente de aula o tutor responsable:')], aula.docente || ''],
    [[B('Motivo del informe:')], `${marca(inf.motivo === 'seguimiento')} Seguimiento (con diagnóstico previo)   ${marca(inf.motivo === 'deteccion')} Detección de señales de alerta (sin diagnóstico)`],
    [[B('¿Cuenta con diagnóstico o certificado?')], `${marca(inf.diagnostico === 'si')} Sí (Especificar: ${inf.diagnostico === 'si' && inf.diagnosticoDetalle ? inf.diagnosticoDetalle : '_______________'})   ${marca(inf.diagnostico === 'no')} No   ${marca(inf.diagnostico === 'proceso')} En proceso`],
  ] });

  // II. Recojo y análisis
  b.push({ t: 'h', texto: 'II. RECOJO Y ANÁLISIS DE LA INFORMACIÓN' });
  b.push({ t: 'h2', texto: '2.1. Características del estudiante' });
  b.push({ t: 'vineta', keep: true, r: [B('Fortalezas, intereses y estilo de aprendizaje: '), It('(Describe las capacidades, habilidades, actividades que disfruta, forma en que aprende mejor —visual, auditiva, manipulativa— y cualidades respecto a su participación, comunicación y autonomía).')] });
  b.push({ t: 'caja', r: [R(T('fortalezas'))], alto: 24 });
  b.push({ t: 'vineta', keep: true, r: [B('Observación por dimensiones (Guía de detección de señales de alerta y necesidades de apoyo):')] });
  b.push({ t: 'p', r: [It('Instrucción para el docente: Marque con una (X) según lo observado de manera persistente en el aula y detalle brevemente en la columna de descripción.')], sangria: 12.7, keep: true });
  const filasObs = [[B('Dimensión'), B('Indicadores observables en el aula'), { texto: 'Sí', b: true, c: true }, { texto: 'A veces', b: true, c: true }, { texto: 'No', b: true, c: true }, B('Descripción concreta (¿Qué hace y cómo lo hace?)')]];
  for (const d of DIMENSIONES) {
    d.items.forEach((it, i) => {
      const v = inf.obs[it.id];
      filasObs.push([i === 0 ? B(d.nombre) : '', it.t,
        { texto: v === 'S' ? 'X' : '', b: true, c: true }, { texto: v === 'AV' ? 'X' : '', b: true, c: true }, { texto: v === 'N' ? 'X' : '', b: true, c: true },
        T('obs_' + it.id)]);
    });
  }
  b.push({ t: 'tabla', anchos: [17, 31, 6, 8.5, 6, 31.5], cab: 1, bandas: true, filas: filasObs });

  b.push({ t: 'h2', texto: '2.2. Análisis del Contexto' });
  b.push({ t: 'vineta', keep: true, r: [B('Contexto Educativo: Identificación de barreras educativas '), It('(Marque y describa las barreras del entorno que limitan el aprendizaje y la participación del estudiante)'), R(':')] });
  b.push({ t: 'tabla', anchos: [55, 45], cab: 1, bandas: true, filas: [
    [B('Tipos de barreras educativas'), B('Descripción de la barrera identificada en el aula o en la I.E.')],
    ...TIPOS_BARRERA.map((t) => [[R(`${marca(inf.barreras[t.id].length > 0)} `), B(t.nombre + ' '), It(t.ej)], T('bar_' + t.id)]),
  ] });
  b.push({ t: 'vineta', keep: true, r: [B('Contexto Familiar: '), It('(Describe las expectativas de la familia sobre su aprendizaje, su nivel de participación en la I.E. y las fortalezas o redes de apoyo con las que cuentan en casa).')] });
  b.push({ t: 'caja', r: [R(T('familia'))], alto: 18 });

  b.push({ t: 'h2', texto: '2.3. Nivel de desarrollo de las competencias' });
  b.push({ t: 'p', r: [It('(Describe las competencias del Currículo Nacional en las que el estudiante presenta mayores desafíos y requiere apoyos).')], keep: true });
  const filasComp = (inf.competencias || []).map((c) => [B(AREAS[c.area]?.nombre || c.area || ''), c.logra || '', c.desafio || '']);
  while (filasComp.length < 3) filasComp.push(['', '', '']);
  b.push({ t: 'tabla', anchos: [24, 38, 38], cab: 1, bandas: true, filas: [
    [B('Área / Competencia(s)'), B('Nivel de avance actual (¿Qué logra hacer?)'), B('Desafíos identificados (¿En qué requiere apoyo?)')],
    ...filasComp,
  ] });

  // III. Conclusiones
  b.push({ t: 'h', texto: 'III. CONCLUSIONES PEDAGÓGICAS' });
  b.push({ t: 'p', r: [It('(Síntesis de las principales fortalezas del estudiante que favorecen su aprendizaje y de las barreras educativas prioritarias que se deben eliminar o reducir).')], keep: true });
  b.push({ t: 'caja', r: [R(T('conclusiones'))], alto: 16 });

  // IV. Recomendaciones
  b.push({ t: 'h', texto: 'IV. RECOMENDACIONES Y ACCIONES INMEDIATAS' });
  b.push({ t: 'h2', texto: '4.1. Ajustes razonables inmediatos en el aula (Acción directa del docente desde hoy)' });
  b.push({ t: 'p', r: [It('(Para garantizar que el estudiante no quede desatendido mientras se gestiona o elabora su Plan Educativo Personalizado - PEP):')] });
  for (const g of AJUSTES) {
    const txt = T('aj_' + g.id);
    b.push({ t: 'vineta', r: [B(g.nombre + ' '), txt ? R(txt) : It(g.ej)] });
  }
  b.push({ t: 'h2', texto: '4.2. Derivación y articulación institucional' });
  b.push({ t: 'vineta', r: [B('Elaboración de Plan Educativo Personalizado (PEP): '), R(`${marca(inf.pep === 'si')} Sí requiere   ${marca(inf.pep === 'dua')} Requiere seguimiento con ajustes DUA.`)] });
  b.push({ t: 'p', r: [It('- Fecha programada de inicio del PEP: '), R(fechaCorta(inf.fechaPep))], sangria: 6.4, align: 'l' });
  b.push({ t: 'vineta', r: [B('Orientación a la familia / Derivación externa (de ser necesario): '), R(DERIVACION.map((d) => `${marca(inf.derivacion.includes(d.id))} ${d.l}`).join('  '))] });
  b.push({ t: 'vineta', r: [B('Compromisos asumidos con la familia: '), R(T('compromisos'))] });
  b.push({ t: 'p', r: [B('Fecha de elaboración: '), R(fechaLarga(inf.fecha))], antes: 4, align: 'l' });
  b.push({ t: 'p', r: [B('FIRMAS DE CONFORMIDAD Y COMPROMISO:')], antes: 2, align: 'l', keep: true });
  const firma = (rotulo, extra, nombre) => [R('\n\n\n______________________________\n'), B(rotulo), ...(extra ? [It(' ' + extra)] : []), ...(nombre ? [R('\n' + nombre)] : [])];
  b.push({ t: 'tabla', anchos: [50, 50], cab: 0, bandas: false, filas: [
    [{ r: firma('Firma del docente de aula / tutor', '', aula.docente) }, { r: firma('Firma de la familia / apoderado', '', est.apoderado) }],
    [{ r: firma('Firma del Director(a) de la I.E.'), gris: true }, { r: firma('Firma del personal del SAEI', '(si cuenta con él)'), gris: true }],
  ] });
  return { logo: aula.encabezado !== false, bloques: b };
}
