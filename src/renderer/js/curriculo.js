// Contenido pedagógico: niveles, áreas (CNEB) y banco de frases.
// Las frases usan marcas de género {o|a}: la primera opción es para
// estudiante hombre y la segunda para estudiante mujer.

export const LOGROS = [
  { v: 'AD', l: 'Logro destacado', n: 4 },
  { v: 'A', l: 'Logro esperado', n: 3 },
  { v: 'B', l: 'En proceso', n: 2 },
  { v: 'C', l: 'En inicio', n: 1 },
];
export const LOGRO_LABEL = Object.fromEntries(LOGROS.map((x) => [x.v, x.l]));
export const LOGRO_NUM = Object.fromEntries(LOGROS.map((x) => [x.v, x.n]));

export const FRECUENCIA = [
  { v: 'S', l: 'Siempre' },
  { v: 'O', l: 'Ocasionalmente' },
  { v: 'C', l: 'Casi nunca' },
];

export const SITUACION = [
  { v: 'AC', l: 'Sí, en relación con sus aprendizajes y comportamiento', c: 'Sí, aprendizaje y comport.' },
  { v: 'C', l: 'Sí, en relación con su comportamiento', c: 'Sí, comportamiento' },
  { v: 'N', l: 'No ha sido afectado', c: 'No ha sido afectado' },
];

export const RELACION = [
  { v: 'MB', l: 'Muy buena' },
  { v: 'B', l: 'Buena' },
  { v: 'R', l: 'Regular' },
  { v: 'D', l: 'Con dificultades' },
];

// ---------------------------------------------------------------- Niveles
const ord = (n) => `${n}.°`;
export const NIVELES = {
  inicial: {
    nombre: 'Inicial',
    grados: [3, 4, 5].map((n) => ({ id: String(n), label: `${n} años` })),
    ciclo: () => 'II',
    gradoTexto: (g, s) => `Inicial – ${g} años${s ? ` – Sección “${s}”` : ''}`,
  },
  primaria: {
    nombre: 'Primaria',
    grados: [1, 2, 3, 4, 5, 6].map((n) => ({ id: String(n), label: ord(n) })),
    ciclo: (g) => (g <= 2 ? 'III' : g <= 4 ? 'IV' : 'V'),
    gradoTexto: (g, s) => `${ord(g)} grado${s ? ` “${s}”` : ''} de Primaria`,
  },
  secundaria: {
    nombre: 'Secundaria',
    grados: [1, 2, 3, 4, 5].map((n) => ({ id: String(n), label: ord(n) })),
    ciclo: (g) => (g <= 2 ? 'VI' : 'VII'),
    gradoTexto: (g, s) => `${ord(g)} grado${s ? ` “${s}”` : ''} de Secundaria`,
  },
};

// ---------------------------------------------------------------- Áreas
// Cada área tiene frases de competencia en presente (3.ª persona, empiezan
// en minúscula) por nivel y, cuando cambia mucho, por ciclo.
const A = {};

A.MAT = {
  nombre: 'Matemática',
  comp: {
    II: [
      'resuelve problemas de cantidad agrupando, ordenando y contando objetos de su entorno',
      'establece relaciones de tamaño, forma y posición con objetos de su entorno',
      'usa expresiones como “muchos”, “pocos”, “más que” y “menos que” al comparar cantidades',
    ],
    III: [
      'resuelve problemas de agregar, quitar, juntar y comparar cantidades con números hasta el 100',
      'identifica patrones de repetición y equivalencias usando material concreto',
      'reconoce formas geométricas, ubica objetos en el espacio y organiza datos en pictogramas',
    ],
    IV: [
      'resuelve problemas con números naturales hasta el millar, las cuatro operaciones y fracciones usuales',
      'identifica patrones numéricos y gráficos, y halla equivalencias sencillas',
      'mide longitudes, masas y tiempos, y organiza datos en tablas y gráficos de barras',
    ],
    V: [
      'resuelve problemas con números naturales, fracciones, decimales y porcentajes',
      'plantea ecuaciones sencillas y reconoce relaciones de proporcionalidad',
      'calcula perímetros, áreas y volúmenes, e interpreta información estadística para tomar decisiones',
    ],
    VI: [
      'resuelve problemas con números racionales, porcentajes y proporcionalidad',
      'plantea y resuelve ecuaciones e inecuaciones lineales',
      'resuelve problemas de geometría y estadística, interpretando tablas y gráficos',
    ],
    VII: [
      'resuelve problemas con números reales, funciones y sistemas de ecuaciones',
      'modela situaciones con expresiones algebraicas y funciones lineales y cuadráticas',
      'aplica relaciones métricas, trigonometría y medidas estadísticas y de probabilidad',
    ],
  },
};

A.COM = {
  nombre: 'Comunicación',
  comp: {
    II: [
      'se comunica oralmente expresando sus necesidades, ideas y emociones',
      'lee imágenes y textos de su entorno, y formula hipótesis sobre su contenido',
      'escribe a su manera y crea proyectos desde los lenguajes artísticos',
    ],
    III: [
      'se expresa oralmente con claridad sobre temas cotidianos',
      'lee textos breves con palabras conocidas y obtiene información explícita',
      'escribe textos sencillos de acuerdo con su nivel de escritura',
    ],
    IV: [
      'se expresa oralmente con orden y adecúa su vocabulario a la situación',
      'lee diversos tipos de textos, deduce ideas y opina sobre su contenido',
      'escribe textos organizados en párrafos, usando conectores y signos de puntuación básicos',
    ],
    V: [
      'se expresa oralmente con fluidez y argumenta sus opiniones',
      'comprende diversos tipos de textos y opina sobre su contenido',
      'redacta textos coherentes y cohesionados, revisando la ortografía y el uso de conectores',
    ],
    VI: [
      'se expresa oralmente de forma organizada y adecuada a la situación comunicativa',
      'lee textos de diversa complejidad, infiere información y evalúa su contenido',
      'escribe textos coherentes y cohesionados, usando adecuadamente recursos ortográficos y gramaticales',
    ],
    VII: [
      'argumenta oralmente sus ideas y respeta otras opiniones',
      'comprende textos complejos en nivel inferencial y crítico, y evalúa la intención del autor',
      'produce textos argumentativos y expositivos bien estructurados',
    ],
  },
};

A.PS = {
  nombre: 'Personal Social',
  comp: {
    II: [
      'construye su identidad, reconoce sus emociones y las expresa',
      'convive y participa respetando los acuerdos y normas del aula',
      'comparte, juega y se relaciona con sus compañeros',
    ],
    default: [
      'construye su identidad, reconoce y expresa sus emociones',
      'convive y participa democráticamente, respetando acuerdos y normas',
      'reconoce hechos históricos de su comunidad y del país, y cuida el ambiente y los recursos',
    ],
  },
};

A.PSI = {
  nombre: 'Psicomotriz',
  comp: {
    default: [
      'se desenvuelve de manera autónoma a través de su motricidad',
      'coordina sus movimientos al correr, saltar, trepar y manipular objetos',
      'explora su cuerpo y sus posibilidades de movimiento con seguridad',
    ],
  },
};

A.DPCC = {
  nombre: 'Desarrollo Personal, Ciudadanía y Cívica',
  corto: 'DPCC',
  comp: {
    default: [
      'construye su identidad y reflexiona sobre sus emociones, valores y proyecto de vida',
      'convive y participa democráticamente, y maneja los conflictos de forma constructiva',
      'delibera sobre asuntos públicos con argumentos y respeto por los derechos humanos',
    ],
  },
};

A.CCSS = {
  nombre: 'Ciencias Sociales',
  comp: {
    default: [
      'construye interpretaciones históricas a partir de diversas fuentes',
      'gestiona responsablemente el espacio y el ambiente',
      'gestiona responsablemente los recursos económicos',
    ],
  },
};

A.CYT = {
  nombre: 'Ciencia y Tecnología',
  comp: {
    II: [
      'indaga sobre objetos y seres de su entorno, haciendo preguntas y explorando',
      'observa, manipula y describe características de elementos de la naturaleza',
      'comunica sus descubrimientos con dibujos, gestos o palabras',
    ],
    III: [
      'indaga sobre fenómenos de su entorno formulando preguntas sencillas',
      'explica con sus palabras características de los seres vivos y los objetos',
      'diseña y construye objetos sencillos para resolver problemas de su entorno',
    ],
    IV: [
      'indaga sobre fenómenos de su entorno formulando preguntas e hipótesis sencillas',
      'explica el mundo natural usando conocimientos científicos',
      'diseña y construye prototipos sencillos para resolver problemas de su entorno',
    ],
    V: [
      'indaga mediante procedimientos científicos y registra sus resultados',
      'explica el mundo natural y los cambios en el ambiente usando conocimientos científicos',
      'diseña y construye soluciones tecnológicas sencillas para resolver problemas de su entorno',
    ],
    default: [
      'indaga mediante métodos científicos, plantea hipótesis y analiza datos',
      'explica el mundo físico a partir de conocimientos sobre los seres vivos, la materia y la energía',
      'diseña y construye soluciones tecnológicas para resolver problemas de su entorno',
    ],
  },
};

A.ING = {
  nombre: 'Inglés',
  comp: {
    default: [
      'se comunica oralmente en inglés usando expresiones y vocabulario básicos',
      'lee textos breves en inglés y obtiene información explícita',
      'escribe frases y textos cortos en inglés sobre temas cotidianos',
    ],
    VI: [
      'se comunica oralmente en inglés en situaciones cotidianas',
      'lee diversos tipos de textos en inglés e infiere su sentido',
      'escribe textos en inglés con vocabulario y estructuras adecuadas',
    ],
    VII: [
      'se comunica oralmente en inglés con fluidez en situaciones cotidianas y académicas',
      'lee diversos tipos de textos en inglés, infiere su sentido y opina sobre ellos',
      'escribe textos en inglés con vocabulario variado y estructuras adecuadas',
    ],
  },
};

A.ART = {
  nombre: 'Arte y Cultura',
  comp: {
    default: [
      'aprecia manifestaciones artístico-culturales de su comunidad y de otros lugares',
      'crea proyectos artísticos usando diversos lenguajes como el dibujo, la música, la danza o el teatro',
      'expresa sus ideas y emociones a través del arte con creatividad',
    ],
  },
};

A.EF = {
  nombre: 'Educación Física',
  comp: {
    default: [
      'se desenvuelve con autonomía a través de su motricidad y coordinación',
      'asume hábitos de vida saludable relacionados con la higiene, la alimentación y la actividad física',
      'participa en juegos y actividades deportivas respetando las reglas y a sus compañeros',
    ],
  },
};

A.REL = {
  nombre: 'Educación Religiosa',
  comp: {
    default: [
      'reflexiona sobre su dimensión espiritual y religiosa, con apertura al diálogo con otras creencias',
      'practica valores como el respeto, la solidaridad y el servicio a los demás',
      'relaciona las enseñanzas de su fe con situaciones de su vida cotidiana',
    ],
  },
};

A.EPT = {
  nombre: 'Educación para el Trabajo',
  comp: {
    default: [
      'gestiona proyectos de emprendimiento económico o social',
      'aplica habilidades técnicas y trabaja cooperativamente en equipo',
      'evalúa los resultados de sus proyectos y propone mejoras',
    ],
  },
};

A.CAS = {
  nombre: 'Castellano como segunda lengua',
  comp: {
    II: [
      'se comunica oralmente en castellano con palabras y frases sencillas',
      'comprende indicaciones sencillas en castellano',
      'participa en canciones, juegos y conversaciones en castellano',
    ],
    default: [
      'se comunica oralmente en castellano en situaciones cotidianas',
      'lee textos sencillos en castellano y comprende su sentido general',
      'escribe textos breves en castellano sobre temas conocidos',
    ],
  },
};

export const AREAS = A;

// Áreas de cada nivel, en el orden en que aparecen en la ficha
// (respetando el orden del Anexo 3). on = marcada por defecto.
export const AREAS_NIVEL = {
  inicial: [
    ['MAT', true], ['COM', true], ['PS', true], ['CYT', true],
    ['PSI', true], ['CAS', false],
  ],
  primaria: [
    ['MAT', true], ['COM', true], ['PS', true], ['CYT', true],
    ['ING', true], ['ART', true], ['EF', true], ['REL', true], ['CAS', false],
  ],
  secundaria: [
    ['MAT', true], ['COM', true], ['DPCC', true], ['CCSS', true], ['CYT', true],
    ['ING', true], ['ART', true], ['EF', true], ['EPT', true], ['REL', true], ['CAS', false],
  ],
};

export function competencias(areaId, ciclo) {
  const c = A[areaId]?.comp || {};
  return c[ciclo] || c.default || [];
}

// ---------------------------------------------------------------- Plantillas por logro
// {C} = competencia con mayúscula inicial, {c} = en minúscula.
export const TPL_LOGRO = {
  AD: [
    'Demuestra un dominio sobresaliente: {c}.',
    'De manera sobresaliente y autónoma, {c}.',
    '{C}, superando lo esperado para el grado.',
  ],
  A: [
    'Logra lo esperado: {c}.',
    'De manera adecuada, {c}.',
    '{C}, según lo esperado para el grado.',
  ],
  B: [
    'Está próxim{o|a} a lograr lo esperado: con apoyo del docente, {c}.',
    'Con apoyo del docente, {c}; necesita acompañamiento para consolidar sus aprendizajes.',
    '{C}, aunque todavía requiere reforzamiento.',
  ],
  C: [
    'Muestra un progreso mínimo: solo con el apoyo constante del docente, {c}.',
    'Con mucha dificultad y acompañamiento permanente, {c}.',
    'Se encuentra en inicio y requiere reforzamiento; con ayuda continua, {c}.',
  ],
};

// ---------------------------------------------------------------- Rasgos (fortalezas)
export const RASGOS = [
  { id: 'responsable', l: 'Responsable', t: 'es responsable y cumple con sus tareas', ti: 'es responsable con sus materiales y actividades del aula' },
  { id: 'participativo', l: 'Participativo/a', t: 'participa activamente en clase' },
  { id: 'creativo', l: 'Creativo/a', t: 'es creativ{o|a} y propone ideas originales' },
  { id: 'solidario', l: 'Solidario/a', t: 'es solidari{o|a} y ayuda a sus compañeros' },
  { id: 'respetuoso', l: 'Respetuoso/a', t: 'es respetuos{o|a} con sus compañeros y docentes' },
  { id: 'ordenado', l: 'Ordenado/a', t: 'es ordenad{o|a} con sus cuadernos y materiales', ti: 'es ordenad{o|a} con sus materiales' },
  { id: 'curioso', l: 'Curioso/a', t: 'es curios{o|a} y muestra interés por aprender' },
  { id: 'perseverante', l: 'Perseverante', t: 'es perseverante y no se rinde ante las dificultades' },
  { id: 'lider', l: 'Líder', t: 'muestra liderazgo en el trabajo en equipo' },
  { id: 'comunicativo', l: 'Se expresa bien', t: 'se expresa con facilidad y confianza' },
  { id: 'lector', l: 'Le gusta leer', t: 'muestra gusto por la lectura', ti: 'muestra interés por los cuentos y la lectura de imágenes' },
  { id: 'artistico', l: 'Artístico/a', t: 'tiene habilidades artísticas para el dibujo, la música o la danza' },
  { id: 'deportista', l: 'Deportista', t: 'destaca en actividades deportivas y recreativas', ti: 'disfruta y destaca en juegos de movimiento' },
  { id: 'tecnologia', l: 'Hábil con la tecnología', t: 'muestra habilidad en el uso de recursos tecnológicos' },
  { id: 'autonomo', l: 'Autónomo/a', t: 'trabaja de manera autónoma' },
  { id: 'puntual', l: 'Puntual', t: 'es puntual y cumple los horarios establecidos' },
];

// ---------------------------------------------------------------- Necesidades (debilidades)
export const NECESIDADES = [
  { id: 'atencion', l: 'Atención / concentración', t: 'le cuesta mantener la atención y la concentración por periodos prolongados', r: 'Brindarle indicaciones breves y ubicarl{o|a} en un lugar con pocas distracciones.' },
  { id: 'lectura', l: 'Comprensión lectora', t: 'presenta dificultades en la comprensión lectora', ti: 'necesita fortalecer la comprensión de cuentos e indicaciones', r: 'Promover el hábito lector y estrategias de comprensión de textos.' },
  { id: 'escritura', l: 'Escritura / ortografía', t: 'necesita mejorar su escritura y ortografía', ti: 'necesita fortalecer su trazo y sus primeras escrituras', r: 'Promover la producción de textos con revisión y acompañamiento.' },
  { id: 'calculo', l: 'Cálculo / problemas', t: 'tiene dificultades en el cálculo y la resolución de problemas', ti: 'necesita fortalecer las nociones de cantidad y conteo', r: 'Usar material concreto y situaciones cotidianas para fortalecer el razonamiento matemático.' },
  { id: 'oral', l: 'Expresión oral', t: 'le cuesta expresarse oralmente frente al grupo', r: 'Promover su participación oral en actividades grupales.' },
  { id: 'timidez', l: 'Timidez', t: 'es tímid{o|a} y participa poco en clase', r: 'Generar un clima de confianza que favorezca su participación.' },
  { id: 'emociones', l: 'Manejo de emociones', t: 'necesita apoyo para reconocer y regular sus emociones', r: 'Fortalecer su desarrollo socioemocional desde la tutoría.' },
  { id: 'habitos', l: 'Hábitos de estudio', t: 'requiere fortalecer sus hábitos de estudio y el cumplimiento de tareas', ti: 'requiere fortalecer sus rutinas y hábitos en el aula', r: 'Establecer rutinas de estudio con apoyo de la familia.' },
  { id: 'organizacion', l: 'Orden / organización', t: 'necesita mejorar el orden y la organización de sus materiales', r: 'Acompañarl{o|a} en la organización de sus materiales y tiempos.' },
  { id: 'normas', l: 'Normas de convivencia', t: 'presenta dificultades para respetar las normas de convivencia', r: 'Establecer acuerdos de convivencia claros y reforzar sus conductas positivas.' },
  { id: 'motricidad', l: 'Motricidad', t: 'necesita fortalecer su coordinación motora', r: 'Proponer actividades que fortalezcan su motricidad fina y gruesa.' },
  { id: 'salud', l: 'Salud (seguimiento)', t: 'presenta una condición de salud que requiere seguimiento', r: 'Coordinar con la familia el seguimiento de su salud.' },
  { id: 'evaluacion', l: 'Requiere evaluación (visual, auditiva u otra)', t: 'podría requerir una evaluación especializada (visual, auditiva u otra)', r: 'Sugerir a la familia una evaluación especializada.' },
];

// ---------------------------------------------------------------- Barreras y apoyos
export const BARRERAS = [
  { id: 'ninguna', l: 'Ninguna identificada', b: 'No se identifican barreras educativas significativas durante el año escolar.', a: 'No requiere apoyos educativos específicos; se sugiere continuar con el acompañamiento regular.' },
  { id: 'ritmo', l: 'Ritmo de aprendizaje', b: 'Su ritmo de aprendizaje requiere más tiempo para consolidar algunas competencias.', a: 'Reforzamiento escolar, actividades diferenciadas y retroalimentación constante.' },
  { id: 'acompanamiento', l: 'Poco acompañamiento en casa', b: 'Cuenta con limitado acompañamiento familiar en sus actividades escolares.', a: 'Orientación a la familia y seguimiento cercano del docente en el cumplimiento de sus actividades.' },
  { id: 'distancia', l: 'Distancia hogar–escuela', b: 'La distancia entre su hogar y la escuela dificulta su asistencia y puntualidad.', a: 'Coordinación con la familia para asegurar su asistencia y flexibilidad en el horario de ingreso.' },
  { id: 'materiales', l: 'Pocos materiales en casa', b: 'Tiene acceso limitado a materiales y recursos educativos en el hogar.', a: 'Facilitarle materiales en el aula y proponer actividades que no dependan de recursos del hogar.' },
  { id: 'lengua', l: 'Lengua materna distinta al castellano', b: 'Su lengua materna es distinta al castellano, lo que influye en la comprensión de algunas actividades.', a: 'Uso de estrategias interculturales y bilingües, y de materiales en su lengua materna.' },
  { id: 'labores', l: 'Labores familiares o del campo', b: 'Apoya en labores familiares o del campo que reducen su tiempo de estudio.', a: 'Coordinar con la familia para asegurar tiempos de estudio y descanso.' },
  { id: 'emocional', l: 'Situación emocional o familiar', b: 'Situaciones emocionales o familiares afectan su desenvolvimiento escolar.', a: 'Acompañamiento socioemocional desde la tutoría y, de ser necesario, derivación al servicio de psicología.' },
  { id: 'nee', l: 'Necesidades educativas especiales', b: 'Presenta necesidades educativas especiales que requieren adaptaciones.', a: 'Adaptaciones curriculares y coordinación con el SAANEE u otro servicio especializado.' },
  { id: 'salud', l: 'Condición de salud', b: 'Una condición de salud afecta su asistencia o participación.', a: 'Coordinación con la familia y el establecimiento de salud, y flexibilidad en las actividades.' },
  { id: 'conectividad', l: 'Sin internet o dispositivos', b: 'Tiene acceso limitado a internet o dispositivos para actividades a distancia.', a: 'Priorizar materiales impresos y actividades presenciales.' },
];

// ---------------------------------------------------------------- Textos generales
export const FORT_GENERICA = {
  AD: [
    'Es un{|a} estudiante dedicad{o|a} que demuestra gran interés por aprender.',
    'Demuestra compromiso con sus aprendizajes y un notable interés por superarse.',
  ],
  A: [
    'Muestra disposición para aprender y cumple con sus actividades escolares.',
    'Es un{|a} estudiante comprometid{o|a} con sus aprendizajes.',
  ],
  B: [
    'Muestra interés por aprender y se esfuerza por mejorar.',
    'Se esfuerza en sus actividades y muestra disposición para mejorar.',
  ],
  C: [
    'Muestra disposición para participar en las actividades del aula cuando recibe acompañamiento.',
    'Participa en las actividades del aula cuando se le brinda apoyo y motivación.',
  ],
};

export const FORT_AREAS_AD_MUCHAS = [
  'Obtiene logros destacados en la mayoría de las áreas.',
  'Alcanza un logro destacado en casi todas las áreas curriculares.',
];
export const FORT_AREAS_AD = [
  'Destaca en {areas}.',
  'Sus mejores logros se observan en {areas}.',
  'Muestra un desempeño sobresaliente en {areas}.',
];
export const FORT_AREAS_ALGUNAS = [
  'Sus mejores avances se observan en {areas}.',
  'Muestra mayor interés y desempeño en {areas}.',
];
export const FORT_AREAS_A = [
  'Alcanza los logros esperados en la mayoría de áreas.',
  'Logra lo esperado en la mayoría de las áreas curriculares.',
];
export const DEB_AREAS_C = [
  'Requiere reforzar sus aprendizajes en {areas}.',
  'Necesita fortalecer sus competencias en {areas}.',
];
export const DEB_AREAS_C_MUCHAS = [
  'Requiere reforzar sus aprendizajes en la mayoría de las áreas, especialmente en {areas}.',
  'Necesita fortalecer sus competencias en la mayoría de las áreas, sobre todo en {areas}.',
];
export const DEB_AREAS_B_MUCHAS = [
  'Tiene aprendizajes en proceso en la mayoría de las áreas, especialmente en {areas}.',
  'Debe consolidar sus aprendizajes en la mayoría de las áreas, sobre todo en {areas}.',
];
export const DEB_AREAS_B = [
  'Tiene aprendizajes en proceso en {areas}.',
  'Debe consolidar sus aprendizajes en {areas}.',
];
export const DEB_NINGUNA = [
  'No se identifican debilidades significativas; se sugiere seguir fortaleciendo su autonomía.',
  'No presenta dificultades significativas durante el año escolar.',
];

export const RELACION_TXT = {
  MB: [
    'Mantiene muy buenas relaciones con sus compañeros; es sociable, colabora en los trabajos en equipo y comparte con entusiasmo en los recreos y demás actividades.',
    'Se relaciona con facilidad y respeto con sus compañeros; es valorad{o|a} por el grupo y participa con alegría en el aula, en los recreos y en otras actividades.',
  ],
  B: [
    'Se relaciona de manera respetuosa y cordial con sus compañeros en el aula, en los recreos y en otras actividades.',
    'Mantiene buenas relaciones con sus compañeros y trabaja en equipo cuando se le solicita.',
  ],
  R: [
    'Se relaciona con un grupo reducido de compañeros; en ocasiones prefiere trabajar o jugar sol{o|a}.',
    'Su relación con sus compañeros es adecuada, aunque a veces se le dificulta integrarse en los trabajos en equipo.',
  ],
  D: [
    'Presenta dificultades para relacionarse con sus compañeros; en ocasiones surgen conflictos que requieren la mediación del docente.',
    'Le cuesta integrarse al grupo y necesita apoyo para fortalecer sus habilidades sociales.',
  ],
};

export const RECO_GENERAL = {
  AD: [
    'Brindarle retos y actividades de mayor complejidad que mantengan su motivación.',
    'Potenciar sus capacidades con actividades desafiantes y oportunidades para apoyar a sus compañeros.',
  ],
  A: [
    'Continuar fortaleciendo sus aprendizajes y su autonomía en el nuevo grado.',
    'Mantener el acompañamiento y reconocer sus logros para sostener su motivación.',
  ],
  B: [
    'Brindarle acompañamiento y retroalimentación oportuna para que consolide los aprendizajes en proceso.',
    'Realizar un seguimiento cercano de sus avances y reforzar los aprendizajes que aún están en proceso.',
  ],
  C: [
    'Priorizar un plan de reforzamiento desde el inicio del año escolar con seguimiento cercano de sus avances.',
    'Implementar desde el inicio del año un plan de reforzamiento y acompañamiento personalizado.',
  ],
};

export const ASISTENCIA_TXT = {
  asistencia: {
    S: ['Asiste de manera regular a la escuela.', 'Mantiene una asistencia regular durante el año escolar.'],
    O: ['Registra algunas inasistencias durante el año.', 'Su asistencia es irregular en algunos periodos del año.'],
    C: ['Presenta inasistencias frecuentes que afectan la continuidad de sus aprendizajes.', 'Falta con frecuencia, lo que afecta sus aprendizajes.'],
  },
  puntualidad: {
    S: ['Llega puntualmente a la escuela.', 'Es puntual al inicio de la jornada escolar.'],
    O: ['En ocasiones llega tarde a la escuela.', 'Registra algunas tardanzas durante el año.'],
    C: ['Llega tarde con frecuencia.', 'Presenta tardanzas frecuentes.'],
  },
  justifica: {
    S: ['Sus faltas o tardanzas son justificadas oportunamente por la familia.', 'Cuando falta o llega tarde, la familia lo justifica oportunamente.'],
    O: ['Justifica solo algunas de sus inasistencias o tardanzas.', 'En ocasiones no justifica sus faltas o tardanzas.'],
    C: ['Sus inasistencias o tardanzas no suelen ser justificadas.', 'Casi nunca justifica sus faltas o tardanzas.'],
  },
};

export const CONDUCTA_TXT = {
  AD: ['Demuestra un comportamiento ejemplar; respeta las normas de convivencia y es un referente para sus compañeros.'],
  A: ['Cumple las normas de convivencia y mantiene un trato respetuoso con sus compañeros y docentes.'],
  B: ['En ocasiones incumple las normas de convivencia; necesita orientación para regular su comportamiento.'],
  C: ['Presenta dificultades frecuentes para respetar las normas de convivencia; requiere acompañamiento de la tutoría y de la familia.'],
};

// Perfiles del llenado rápido ("la mayoría de mi aula tiene logro...")
export const PERFILES = {
  AD: { logro: 'AD', conducta: { literal: 'AD', numerica: '19' }, asistencia: 'S', puntualidad: 'S', justifica: 'S', participa: 'S', comunicacion: 'S', situacion: 'N', apoyo: 'S', relacion: 'MB' },
  A: { logro: 'A', conducta: { literal: 'A', numerica: '16' }, asistencia: 'S', puntualidad: 'S', justifica: 'S', participa: 'S', comunicacion: 'S', situacion: 'N', apoyo: 'S', relacion: 'B' },
  B: { logro: 'B', conducta: { literal: 'A', numerica: '14' }, asistencia: 'S', puntualidad: 'O', justifica: 'S', participa: 'O', comunicacion: 'O', situacion: 'N', apoyo: 'O', relacion: 'B' },
  C: { logro: 'C', conducta: { literal: 'B', numerica: '12' }, asistencia: 'O', puntualidad: 'O', justifica: 'O', participa: 'O', comunicacion: 'O', situacion: 'N', apoyo: 'C', relacion: 'R' },
};

// ---------------------------------------------------------------- Comprensión lectora (opcional)
// La R.M. N.° 751-2026-MINEDU (num. 6.1.1 g) pide indicar el nivel alcanzado en
// comprensión lectora; el Anexo 3 no tiene una fila para eso, así que se escribe
// dentro de la fila de Comunicación.
export const LECTORA = [
  { v: 'CR', l: 'Crítico', li: 'Destacado',
    t: 'alcanza el nivel crítico; deduce ideas, opina y reflexiona sobre el contenido y la forma de los textos que lee.',
    ti: 'interpreta con autonomía imágenes, cuentos y textos de su entorno, y comenta lo que le gusta y por qué.' },
  { v: 'IN', l: 'Inferencial', li: 'Logrado',
    t: 'alcanza el nivel inferencial; deduce ideas, relaciones y el propósito de los textos que lee.',
    ti: 'anticipa el contenido de cuentos e imágenes y dice de qué tratan.' },
  { v: 'LI', l: 'Literal', li: 'En proceso',
    t: 'alcanza el nivel literal; ubica información explícita, pero aún le cuesta deducir ideas que no están escritas en el texto.',
    ti: 'reconoce personajes y hechos de los cuentos que escucha con apoyo del docente.' },
  { v: 'NL', l: 'Aún no literal', li: 'En inicio',
    t: 'aún no consolida el nivel literal; necesita apoyo para ubicar información explícita y comprender lo que lee.',
    ti: 'necesita acompañamiento para prestar atención y comprender los cuentos que escucha.' },
];
