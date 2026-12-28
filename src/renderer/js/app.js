// MK Docente Studio — interfaz principal
import * as G from './generator.js';
import * as C from './curriculo.js';
import * as Imp from './importer.js';
import { fichaHTML, documentoPDF, FICHA_CSS } from './ficha-html.js';
import { I, LOGO } from './iconos.js';
import * as INF from './informe.js';
import * as RES from './resumen.js';
import { modeloHTML, documentoModelo, MODELO_CSS } from './modelo.js';
import * as CAL from './calendario.js';
import * as RG from './registro.js';
import * as INC from './incidencias.js';
import { vistaCalendario } from './vista-calendario.js';
import { vistaNotas, vistaConducta, vistaProgreso } from './vista-registro.js';
import { vistaIncidencias } from './vista-incidencias.js';

const api = window.api;
const $ = (sel, el = document) => el.querySelector(sel);
const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

const S = {
  info: { version: '', empaquetado: false, carpetaDatos: '' },
  ajustes: { tema: 'sistema', texto: 'normal', autoUpdate: true },
  aulas: [],
  aula: null,
  paso: 1,
  sel: new Set(),
  actual: null,
  buscar: '',
  zoom: 0.9,
  update: null,
  infActual: null,
  ultimo: {},
};

// Etiquetas cortas para la grilla
const CORTO = { MAT: 'Mat.', COM: 'Com.', PS: 'P. Social', CYT: 'CyT', ING: 'Inglés', ART: 'Arte', EF: 'Ed. Física', REL: 'Religión', DPCC: 'DPCC', CCSS: 'CC. SS.', EPT: 'EPT', CAS: 'Cast. L2', PSI: 'Psicomotriz' };
const FREC_CORTO = { S: 'Siempre', O: 'Ocasional', C: 'Casi nunca' };
const SIT_CORTO = { AC: 'Sí, apr. y comp.', C: 'Sí, comport.', N: 'No' };
const REL_CORTO = { MB: 'Muy buena', B: 'Buena', R: 'Regular', D: 'Difícil' };
const SEXO_LETRA = (s) => (s === 'F' ? 'M' : s === 'M' ? 'H' : '?');

// Enlace para compartir el programa (página de descarga)
const ENLACE_DESCARGA = 'https://github.com/muchikmedia-arch/mk-docente-studio#descargar';
const MENSAJE_COMPARTIR = 'Hola colega 👋 Te comparto MK Docente Studio, un programa gratuito para Windows con herramientas para el año escolar 2027 (R.M. N.° 751-2026-MINEDU): fichas de trayectoria (Anexo N.° 3) e informes pedagógicos (Anexo N.° 1) de todo el aula en minutos, registro de notas de 0 a 20 con informe de progreso, registro de incidencias y el calendario 2027. Todo en Word o PDF. Carga la lista desde Excel, Word o el SIAGIE y funciona sin internet. Es totalmente gratis: si alguien te lo quiere vender, no lo compres. Descárgalo aquí:';

// Avisos de los datos que pide la norma pero no tienen espacio en el Anexo 3
const RM = 'La R.M. N.° 751-2026-MINEDU';
const TIP = {
  lectora: `Opcional. ${RM} (numeral 6.1.1, literal g) pide indicar el nivel alcanzado en comprensión lectora, pero el Anexo 3 no tiene un espacio para eso. Si lo marcas, el programa lo escribe dentro de la fila de Comunicación.`,
  contacto: `Opcional. ${RM} (numeral 6.1.1, literal g) pide el dato de contacto de los padres de familia, pero el Anexo 3 no tiene un espacio para eso. Si lo escribes, se agrega una fila al final de los Datos generales.`,
  faltas: `Opcional. ${RM} (numeral 6.1.1, literal g) pide reportar la asistencia y la puntualidad cuando hay inasistencia recurrente. El Anexo 3 solo tiene casillas: si escribes cuántas faltas o tardanzas tuvo, el programa lo agrega en «Describa brevemente».`,
  conducta: `${RM} (numeral 6.1.3) indica que la nota de conducta va de 0 a 20. Si es menor a 11, la descripción es obligatoria (numeral 6.1.4) y el estudiante tiene matrícula condicional para el siguiente año.`,
  hermanos: 'Cuántos hermanos son en total, contando al estudiante. Si es hijo(a) único(a), escribe 1.',
  lugar: 'Qué número de hijo(a) es: 1 = el mayor. No puede ser mayor que el número de hermanos.',
};
const ICONO_INFO = '<span class="opc" aria-hidden="true">i</span>';

// Contacto de Muchik Media para sugerencias y errores
const CORREO = 'muchikmedia@gmail.com';
const WHATSAPP = '51916283868';
const WHATSAPP_VER = '916 283 868';
const YAPE_NOMBRE = 'Alex Vas.';
// Única página oficial de descarga (se muestra en el aviso contra la venta)
const ENLACE_OFICIAL = 'github.com/muchikmedia-arch/mk-docente-studio';

// =====================================================================
// Arranque
// =====================================================================
async function iniciar() {
  try { S.info = await api.info(); } catch { /* vista previa sin Electron */ }
  try { S.ajustes = await api.ajustes.leer(); } catch { /* ok */ }
  aplicarAjustes();
  comprobarQR();
  api.actualizar?.alEvento?.(alEventoUpdate);
  api.exportar?.alProgreso?.(({ n, total }) => {
    const b = $('#prog-exp div');
    if (b) b.style.width = `${Math.round((n / total) * 100)}%`;
    const t = $('#prog-exp-txt');
    if (t) t.textContent = `${n} de ${total}`;
  });
  await irInicio();
  avisoGratuito();
}

function aplicarAjustes() {
  const r = document.documentElement;
  r.dataset.theme = S.ajustes.tema === 'oscuro' ? 'dark' : S.ajustes.tema === 'claro' ? 'light' : '';
  if (!r.dataset.theme) delete r.dataset.theme;
  r.dataset.texto = S.ajustes.texto || 'normal';
}

// =====================================================================
// Guardado automático
// =====================================================================
let tGuardar = null;
function guardar() {
  if (!S.aula) return;
  S.aula.modificado = new Date().toISOString();
  const ind = $('#guardado');
  if (ind) ind.textContent = 'Guardando…';
  clearTimeout(tGuardar);
  tGuardar = setTimeout(async () => {
    try {
      await api.aulas.guardar(S.aula);
      const i2 = $('#guardado');
      if (i2) i2.textContent = 'Guardado en esta PC ✓';
    } catch (e) {
      toast('No se pudo guardar: ' + e.message, { error: true });
    }
  }, 350);
}
async function guardarYa() {
  if (!S.aula) return;
  clearTimeout(tGuardar);
  await api.aulas.guardar(S.aula);
}

// =====================================================================
// Estructura general
// =====================================================================
function tituloAula(a) {
  if (!a) return '';
  const n = C.NIVELES[a.nivel];
  const g = n.grados.find((x) => x.id === String(a.grado))?.label || a.grado;
  return `${n.nombre} · ${g}${a.nivel === 'inicial' ? '' : ' grado'}${a.seccion ? ` “${a.seccion}”` : ''} · ${a.anio}`;
}

function shell(contenido) {
  const enAula = !!S.aula;
  $('#app').innerHTML = `
  <header class="top">
    <div class="marca">${LOGO}<div>MK Docente Studio<small>Herramientas del docente · Año escolar ${CAL.ANIO}</small></div></div>
    <div class="titulo-aula">${enAula ? `<span class="muted">›</span><b>${esc(tituloAula(S.aula))}</b><span class="guardado" id="guardado">Guardado en esta PC ✓</span>` : ''}</div>
    <div class="acciones">
      ${enAula ? `<button class="btn fantasma" data-acc="inicio">${I.casa}Mis aulas</button>` : ''}
      <button class="btn sec" data-acc="compartir" title="Compartir el programa con tus colegas">${I.compartir}Compartir</button>
      <button class="btn fantasma icono" data-acc="ajustes" title="Ajustes">${I.engrane}</button>
      <button class="btn fantasma icono" data-acc="acerca" title="Acerca de">${I.info}</button>
    </div>
  </header>
  <div id="banner"></div>
  ${enAula ? pasosHTML() : ''}
  <main class="contenido" id="contenido">${contenido}</main>
  <footer class="pie">
    <span>MK Docente Studio ${esc(S.info.version || '')} · <b class="gratis-pie" data-acc="aviso-gratis" data-tip="Este programa es gratuito. Si alguien te lo vendió, denúncialo.">Gratuito, prohibida su venta</b> · Hecho por Muchik Media | Apps · Trujillo, Perú</span>
    <span style="flex:1"></span>
    <button class="btn fantasma chico" data-acc="sugerencias">${I.mensaje}Sugerencias o errores</button>
    <button class="btn fantasma chico" data-acc="compartir">${I.compartir}Compartir con colegas</button>
    ${S.qr ? `<button class="btn chico cafe" data-acc="colabora">☕ Colabora</button>` : ''}
  </footer>`;
  pintarBanner();
}

// Secciones del aula y sus pasos
const SECCIONES = [
  { id: 'aula', t: 'Tu aula', ic: 'usuarios', pasos: [1, 2] },
  { id: 'ficha', t: 'Ficha de trayectoria', ic: 'ficha', pasos: [3, 4], tip: 'Anexo N.° 3 de la R.M. N.° 751-2026-MINEDU' },
  { id: 'informe', t: 'Informe pedagógico', ic: 'doc', pasos: ['informe'], tip: 'Anexo N.° 1 de la R.M. N.° 751-2026-MINEDU' },
  { id: 'registro', t: 'Notas y progreso', ic: 'notas', pasos: ['notas', 'conducta', 'progreso'], tip: 'Registro de notas de 0 a 20, conducta, asistencia e informe de progreso' },
  { id: 'incidencias', t: 'Incidencias', ic: 'alerta', pasos: ['incidencias'], tip: 'Faltas, medidas correctivas y comunicados a la familia' },
  { id: 'calendario', t: `Calendario ${CAL.ANIO}`, ic: 'calendario', pasos: ['calendario'], tip: 'Calendarización, feriados y calendario cívico' },
  { id: 'resumen', t: 'Resumen del aula', ic: 'grafico', pasos: ['resumen'], tip: 'Las alertas de las fichas en una sola hoja' },
];
const NOMBRE_PASO = { 1: 'Datos del aula', 2: 'Estudiantes', 3: 'Llenar fichas', 4: 'Revisar y descargar', notas: 'Notas', conducta: 'Conducta y asistencia', progreso: 'Informe de progreso' };
const seccionDe = (paso) => SECCIONES.find((x) => x.pasos.includes(paso)) || SECCIONES[0];

function pasosHTML() {
  const a = S.aula;
  const n = a.estudiantes.length;
  const actual = seccionDe(S.paso);
  const nInf = a.estudiantes.filter((e) => e.informe).length;
  const nAlertas = (a.incidencias || []).length ? INC.alertas(a, a.incidencias).length : 0;
  const cuenta = { informe: nInf, incidencias: nAlertas };
  const secs = SECCIONES.map((sec) => {
    const destino = S.ultimo[sec.id] ?? sec.pasos[0];
    const c = cuenta[sec.id];
    return `<button class="seccion ${sec === actual ? 'activo' : ''}" data-paso="${destino}"${sec.tip ? ` title="${esc(sec.tip)}"` : ''}>${I[sec.ic]}<span>${esc(sec.t)}</span>${c ? `<span class="cuenta ${sec.id === 'incidencias' ? 'alerta' : ''}">${c}</span>` : ''}</button>`;
  }).join('');
  let sub = '';
  if (actual.pasos.length > 1) {
    const hecho = {
      1: true, 2: n > 0, 3: n > 0 && a.estudiantes.some((e) => Object.keys(e.logros).length), 4: false,
      notas: false, conducta: false, progreso: false,
    };
    sub = `<nav class="pasos">${actual.pasos.map((p, i) => {
      const act = S.paso === p;
      const h = hecho[p] && !act;
      const t = p === 2 && n ? `${NOMBRE_PASO[p]} (${n})` : NOMBRE_PASO[p];
      return `<button class="paso ${act ? 'activo' : ''} ${h ? 'hecho' : ''}" data-paso="${p}"><span class="num">${h ? '✓' : i + 1}</span>${esc(t)}</button>`;
    }).join('')}</nav>`;
  }
  return `<nav class="secciones">${secs}</nav>${sub}`;
}

document.addEventListener('click', async (e) => {
  const acc = e.target.closest('[data-acc]');
  if (acc) {
    const a = acc.dataset.acc;
    if (a === 'inicio') { await guardarYa(); irInicio(); }
    if (a === 'ajustes') abrirAjustes();
    if (a === 'acerca') abrirAcerca();
    if (a === 'compartir') abrirCompartir();
    if (a === 'colabora') abrirCafe();
    if (a === 'sugerencias') abrirSugerencias();
    if (a === 'aviso-gratis') avisoGratuito();
    if (a === 'escribir-correo' || a === 'escribir-whatsapp') escribirAMuchik(a === 'escribir-correo' ? 'correo' : 'whatsapp');
    return;
  }
  const p = e.target.closest('.pasos [data-paso], .secciones [data-paso]');
  if (p) irPaso(/^\d+$/.test(p.dataset.paso) ? Number(p.dataset.paso) : p.dataset.paso);
});

function irPaso(n) {
  if (!S.aula) return;
  const necesitaLista = typeof n === 'number' ? n > 2 : ['informe', 'notas', 'conducta', 'progreso', 'incidencias'].includes(n);
  if (necesitaLista && !S.aula.estudiantes.length) {
    toast('Primero agrega a tus estudiantes.');
    n = 2;
  }
  S.paso = n;
  S.ultimo[seccionDe(n).id] = n;
  cerrarPop();
  shell('');
  const cont = $('#contenido');
  if (n === 1) pasoAula(cont);
  if (n === 2) pasoEstudiantes(cont);
  if (n === 3) pasoLlenar(cont);
  if (n === 4) pasoRevisar(cont);
  if (n === 'informe') vistaInforme(cont);
  if (n === 'resumen') vistaResumen(cont);
  if (n === 'calendario') vistaCalendario(cont, ctx);
  if (n === 'notas') vistaNotas(cont, ctx);
  if (n === 'conducta') vistaConducta(cont, ctx);
  if (n === 'progreso') vistaProgreso(cont, ctx);
  if (n === 'incidencias') vistaIncidencias(cont, ctx);
  cont.scrollTop = 0;
}

// =====================================================================
// Inicio: mis aulas
// =====================================================================
async function irInicio() {
  S.aula = null;
  S.sel.clear();
  try { S.aulas = await api.aulas.listar(); } catch { S.aulas = []; }
  const tarjetas = S.aulas.map((a) => {
    const n = C.NIVELES[a.nivel] || C.NIVELES.primaria;
    const g = n.grados.find((x) => x.id === String(a.grado))?.label || a.grado;
    const fecha = a.modificado ? new Date(a.modificado).toLocaleDateString('es-PE', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : '';
    return `<div class="aula-card" role="button" tabindex="0" data-abrir="${esc(a.id)}">
      <span class="nivel">${n.nombre} · ${esc(a.anio)}</span>
      <span class="grado">${esc(g)}${a.nivel === 'inicial' ? '' : ' grado'}${a.seccion ? ` “${esc(a.seccion)}”` : ''}</span>
      ${a.ie ? `<span class="muted small">${esc(a.ie)}</span>` : ''}
      ${a.recibido || a.origen || a.informes ? `<span class="insignias">${a.recibido ? `<span class="insignia" title="Fichas que te entregó otro docente">Recibida${a.recibido.de ? ` · ${esc(a.recibido.de)}` : ''}</span>` : ''}${a.origen ? `<span class="insignia">Viene de ${esc(a.origen.anio)}</span>` : ''}${a.informes ? `<span class="insignia">${a.informes} informe${a.informes === 1 ? '' : 's'} pedagógico${a.informes === 1 ? '' : 's'}</span>` : ''}</span>` : ''}
      <span class="meta">${a.estudiantes} estudiante${a.estudiantes === 1 ? '' : 's'} · ${esc(fecha)}</span>
      ${a.estudiantes && siguienteGrado(a.nivel, a.grado) ? `<button class="btn chico sec pasar" data-pasar="${esc(a.id)}" title="Crear el aula del siguiente año con los mismos estudiantes">${I.siguiente}Pasar a ${Number(a.anio) + 1 || 'siguiente año'}</button>` : ''}
      <button class="btn chico peligro borrar" data-borrar="${esc(a.id)}" title="Eliminar aula">${I.basura}</button>
    </div>`;
  }).join('');
  const herr = HERRAMIENTAS.map((h) => `<button class="herr-card" data-herr="${h.paso}">
      <span class="herr-ic c-${h.color}">${I[h.ic]}</span>
      <span class="herr-txt"><span class="herr-tit"><b>${esc(h.t)}</b>${h.tag ? `<span class="herr-tag ${h.tag === 'Nuevo' ? 'nuevo' : ''}">${esc(h.tag)}</span>` : ''}</span><span>${esc(h.d)}</span></span></button>`).join('');
  shell(`<div class="pagina">
    <section class="hero">
      <div>
        <h1>El trabajo de tu aula, listo en minutos</h1>
        <p>Fichas de trayectoria, informes pedagógicos, notas con informe de progreso, incidencias y calendario ${CAL.ANIO}, según la R.M. N.° 751-2026-MINEDU. Carga tu lista una sola vez y úsala en todo.</p>
        <div class="chips-info">
          <span class="chip-info">${I.escudo}Tus datos se quedan en esta PC</span>
          <span class="chip-info">${I.rayo}Funciona sin internet</span>
          <span class="chip-info">${I.usuarios}Inicial, Primaria y Secundaria</span>
        </div>
      </div>
      <div class="hero-acc">
        <button class="btn pri grande" data-nueva>${I.mas}Nueva aula</button>
      </div>
    </section>
    <div class="cab cab-herr"><div><h1>Herramientas</h1><p>Elige una para empezar. Todas usan la lista de estudiantes de tu aula.</p></div></div>
    <div class="herramientas">${herr}</div>
    <div class="cab" style="margin-top:22px"><div><h1>Mis aulas</h1><p>Cada aula guarda su lista, sus fichas, sus notas y su calendario. Puedes volver cuando quieras.</p></div></div>
    <div class="aulas">
      <button class="aula-card nueva" data-nueva>${I.mas}<span>Crear una nueva aula</span></button>
      ${tarjetas}
    </div>
  </div>`);
  const cont = $('#contenido');
  cont.addEventListener('click', async (e) => {
    const b = e.target.closest('[data-borrar]');
    if (b) {
      e.stopPropagation();
      const a = S.aulas.find((x) => x.id === b.dataset.borrar);
      if (await confirmar('¿Eliminar esta aula?', `Se moverá a la papelera dentro de la carpeta de datos del programa${a ? ` (${a.estudiantes} estudiantes)` : ''}.`, 'Eliminar', true)) {
        await api.aulas.eliminar(b.dataset.borrar);
        irInicio();
      }
      return;
    }
    const ps = e.target.closest('[data-pasar]');
    if (ps) { e.stopPropagation(); return pasarSiguienteAnio(ps.dataset.pasar); }
    const h = e.target.closest('[data-herr]');
    if (h) return abrirHerramienta(h.dataset.herr);
    if (e.target.closest('[data-recibidas]')) return abrirRecibidas();
    if (e.target.closest('[data-nueva]')) return nuevaAula();
    const ab = e.target.closest('[data-abrir]');
    if (ab) abrirAula(ab.dataset.abrir);
  });
  cont.addEventListener('keydown', (e) => {
    const ab = e.target.closest('[data-abrir]');
    if (ab && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); abrirAula(ab.dataset.abrir); }
  });
}

function migrar(a) {
  a.estudiantes = (a.estudiantes || []).map((e) => {
    const est = G.nuevoEstudiante(e);
    if (est.informe) est.informe = INF.normalizarInforme(est.informe, est);
    if (est.registro) RG.normalizarRegistro(est);
    return est;
  });
  if (a.encabezado === undefined) a.encabezado = true;
  if (a.calendario) a.calendario = CAL.normalizarConfig(a.calendario);
  if (a.incidencias) a.incidencias = INC.normalizarLista(a.incidencias, a);
  if (a.registro && (typeof a.registro !== 'object' || Array.isArray(a.registro))) delete a.registro;
  return a;
}

async function abrirAula(id, paso) {
  try {
    S.aula = migrar(await api.aulas.abrir(id));
    S.sel.clear();
    S.ultimo = {};
    S.actual = S.aula.estudiantes[0]?.id || null;
    irPaso(paso ?? (S.aula.estudiantes.length ? 3 : 2));
  } catch (e) {
    toast('No se pudo abrir el aula: ' + e.message, { error: true });
  }
}

// Herramientas de la pantalla de inicio
const HERRAMIENTAS = [
  { paso: 3, t: 'Ficha de trayectoria', d: 'Todo el aula en minutos, en Word o PDF.', ic: 'ficha', color: 'azul', tag: 'Anexo 3' },
  { paso: 'informe', t: 'Informe pedagógico', d: 'Para estudiantes con discapacidad o señales de alerta.', ic: 'doc', color: 'morado', tag: 'Anexo 1' },
  { paso: 'notas', t: 'Registro de notas', d: 'Notas de 0 a 20, conducta e informe de progreso.', ic: 'notas', color: 'verde', tag: 'Nuevo' },
  { paso: 'incidencias', t: 'Incidencias', d: 'Faltas, medidas correctivas y comunicados a la familia.', ic: 'alerta', color: 'rojo', tag: 'Nuevo' },
  { paso: 'calendario', t: `Calendario ${CAL.ANIO}`, d: 'Bimestres o trimestres, feriados y fechas cívicas.', ic: 'calendario', color: 'naranja', tag: 'Nuevo' },
  { paso: 'resumen', t: 'Resumen del aula', d: 'Las alertas de las fichas para planificar.', ic: 'grafico', color: 'celeste' },
  { paso: 'pasar', t: 'Pasar al nuevo año', d: 'El aula del grado siguiente, con los mismos estudiantes.', ic: 'siguiente', color: 'azul' },
  { paso: 'recibidas', t: 'Fichas recibidas', d: 'Abre el archivo del docente del año anterior.', ic: 'abrir', color: 'gris' },
];
async function abrirHerramienta(paso) {
  if (paso === 'recibidas') return abrirRecibidas();
  const h = HERRAMIENTAS.find((x) => String(x.paso) === String(paso));
  const destino = /^\d+$/.test(paso) ? Number(paso) : paso;
  let aulas = S.aulas;
  if (paso === 'pasar') {
    aulas = aulas.filter((x) => x.estudiantes && siguienteGrado(x.nivel, x.grado));
    if (!aulas.length) return toast('Primero crea tu aula y agrega a tus estudiantes. Luego podrás pasarla al año siguiente.');
    if (aulas.length === 1) return pasarSiguienteAnio(aulas[0].id);
  }
  if (!aulas.length) {
    nuevaAula();
    toast(`Primero escribe los datos de tu aula${destino === 'calendario' ? '' : ' y agrega a tus estudiantes'}. Luego entra a «${h?.t || 'la herramienta'}» desde la barra de arriba.`, { duracion: 8000 });
    return;
  }
  if (aulas.length === 1) return abrirAula(aulas[0].id, destino);
  const m = modal(`
    <div class="modal-cab"><h2>${esc(h?.t || '')}: ¿en qué aula?</h2><button class="btn fantasma icono" data-cerrar>${I.x}</button></div>
    <div class="modal-cuerpo"><div class="lista-elegir">${aulas.map((x) => `<button data-elegir-aula="${esc(x.id)}"><b>${esc(tituloAula(x))}</b><span class="muted small">${x.ie ? esc(x.ie) + ' · ' : ''}${x.estudiantes} estudiante${x.estudiantes === 1 ? '' : 's'}</span></button>`).join('')}</div></div>
    <div class="modal-pie"><button class="btn" data-cerrar>Cancelar</button></div>`, { clase: 'medio' });
  m.el.onclick = (e) => {
    const b = e.target.closest('[data-elegir-aula]');
    if (!b) return;
    m.cerrar();
    if (paso === 'pasar') pasarSiguienteAnio(b.dataset.elegirAula);
    else abrirAula(b.dataset.elegirAula, destino);
  };
}

function nuevaAula() {
  S.aula = G.nuevaAula({ nivel: 'primaria' });
  S.actual = null;
  S.ultimo = {};
  guardar();
  irPaso(1);
}

// =====================================================================
// Paso 1: datos del aula
// =====================================================================
function pasoAula(cont) {
  const a = S.aula;
  const nivel = C.NIVELES[a.nivel];
  const areasNivel = C.AREAS_NIVEL[a.nivel];
  cont.innerHTML = `<div class="pagina">
    <div class="cab"><div><h1>¿De qué aula son las fichas?</h1><p>Estos datos se repiten en todas las fichas. Los escribes una sola vez.</p></div></div>
    <div class="tarjeta pad form">
      <div class="campo"><span class="lbl">Nivel</span>
        <div class="seg" data-seg="nivel">${Object.entries(C.NIVELES).map(([k, n]) => `<button class="${a.nivel === k ? 'on' : ''}" data-v="${k}">${n.nombre}</button>`).join('')}</div>
      </div>
      <div class="fila2">
        <div class="campo"><span class="lbl">${a.nivel === 'inicial' ? 'Edad del aula' : 'Grado que cursaron'}</span>
          <div class="seg" data-seg="grado">${nivel.grados.map((g) => `<button class="${String(a.grado) === g.id ? 'on' : ''}" data-v="${g.id}">${g.label}</button>`).join('')}</div>
        </div>
        <div class="fila2">
          <div class="campo"><label for="f-seccion">Sección</label><input id="f-seccion" class="input" data-f="seccion" value="${esc(a.seccion)}" maxlength="20" placeholder="A, B, Única…"></div>
          <div class="campo"><label for="f-anio">Año escolar</label><input id="f-anio" class="input" data-f="anio" value="${esc(a.anio)}" maxlength="4" inputmode="numeric"><div class="ayuda">El año de esta aula. Para las fichas de trayectoria, el año que termina.</div></div>
        </div>
      </div>
      <div class="fila2">
        <div class="campo"><label for="f-ie">Institución educativa <span class="muted small">(opcional)</span></label><input id="f-ie" class="input" data-f="ie" value="${esc(a.ie)}" placeholder="Ej.: I.E. N.° 80123 San José"><div class="ayuda">Te ayuda a reconocer el aula en tu lista. No se imprime: la ficha sale igual al formato oficial.</div></div>
        <div class="campo"><label for="f-doc">Docente o tutor(a) <span class="muted small">(opcional)</span></label><input id="f-doc" class="input" data-f="docente" value="${esc(a.docente)}" placeholder="Tu nombre, si quieres que aparezca bajo la firma"></div>
      </div>
      <div class="campo"><span class="lbl">Áreas que aparecen en la ficha</span>
        <div class="chk-areas">${areasNivel.map(([id]) => `<label class="chk ${a.areas.includes(id) ? 'on' : ''}"><input type="checkbox" data-area="${id}" ${a.areas.includes(id) ? 'checked' : ''}>${esc(C.AREAS[id].nombre)}</label>`).join('')}</div>
        <div class="ayuda">Si no calificas un área, déjala marcada: su fila saldrá en blanco para llenarla a mano. Al final siempre está la fila “Otras”.</div>
      </div>
      <div class="fila3">
        <div class="campo"><span class="lbl" data-tip="${esc(TIP.conducta)}">Nota de conducta ${ICONO_INFO}</span>
          <div class="seg" data-seg="conductaEscala"><button class="${a.conductaEscala === 'literal' ? 'on' : ''}" data-v="literal">AD · A · B · C</button><button class="${a.conductaEscala === 'numerica' ? 'on' : ''}" data-v="numerica">0 a 20</button></div>
          <div class="ayuda">La norma pide de 0 a 20.</div>
        </div>
        <div class="campo"><span class="lbl">Nombre en la ficha</span>
          <div class="seg" data-seg="formatoNombre"><button class="${a.formatoNombre === 'nombres' ? 'on' : ''}" data-v="nombres">Nombres Apellidos</button><button class="${a.formatoNombre === 'apellidos' ? 'on' : ''}" data-v="apellidos">Apellidos, Nombres</button></div>
        </div>
        <div class="campo"><span class="lbl">Opciones de la hoja</span>
          <label class="switch"><input type="checkbox" data-op="encabezado" ${a.encabezado !== false ? 'checked' : ''}>Logo del Minedu en la parte superior</label>
          <label class="switch" style="margin-top:6px"><input type="checkbox" data-op="firma" ${a.firma ? 'checked' : ''}>Espacio para la firma del docente</label>
        </div>
      </div>
    </div>
    <div class="tarjeta pad opcionales">
      <h2>Datos opcionales que pide la norma</h2>
      <p class="muted" style="margin:2px 0 10px">La R.M. N.° 751-2026-MINEDU pide estos datos, pero el formato del Anexo 3 no tiene un espacio para ellos. No son obligatorios: si los llenas, el programa los agrega a la ficha; si los dejas vacíos, la ficha sale igual que el formato oficial.</p>
      <ul>
        <li data-tip="${esc(TIP.lectora)}"><b>Nivel de comprensión lectora</b> ${ICONO_INFO}<span class="muted"> · se marca en «Llenar fichas» y se escribe en la fila de Comunicación.</span></li>
        <li data-tip="${esc(TIP.contacto)}"><b>Contacto de los padres</b> ${ICONO_INFO}<span class="muted"> · se escribe en «Estudiantes» y se agrega a los Datos generales.</span></li>
        <li data-tip="${esc(TIP.faltas)}"><b>Número de faltas y tardanzas</b> ${ICONO_INFO}<span class="muted"> · se escribe en «Llenar fichas» y se agrega en «Describa brevemente».</span></li>
      </ul>
    </div>
    <div class="pie-paso"><span></span><button class="btn pri grande" data-sig>Siguiente: estudiantes ${I.der}</button></div>
  </div>`;

  cont.oninput = (e) => {
    const f = e.target.dataset.f;
    if (f) {
      a[f] = f === 'anio' ? e.target.value.replace(/\D/g, '').slice(0, 4) : e.target.value;
      if (f === 'anio') e.target.value = a.anio;
      guardar();
      const t = $('.titulo-aula b');
      if (t) t.textContent = tituloAula(a);
    }
  };
  cont.onchange = (e) => {
    const ar = e.target.dataset.area;
    if (ar) {
      if (e.target.checked) { if (!a.areas.includes(ar)) a.areas.push(ar); } else a.areas = a.areas.filter((x) => x !== ar);
      e.target.closest('.chk').classList.toggle('on', e.target.checked);
      guardar();
    }
    const op = e.target.dataset.op;
    if (op) { a[op] = e.target.checked; guardar(); }
  };
  cont.onclick = async (e) => {
    const b = e.target.closest('[data-seg] button');
    if (b) {
      const campo = b.parentElement.dataset.seg;
      const v = b.dataset.v;
      if (campo === 'nivel' && v !== a.nivel) {
        const conDatos = a.estudiantes.some((x) => Object.keys(x.logros).length);
        if (conDatos && !(await confirmar('¿Cambiar el nivel?', 'Las áreas cambiarán y las notas de las áreas que no existen en el nuevo nivel no aparecerán en las fichas.', 'Cambiar nivel'))) return;
        a.nivel = v;
        a.grado = C.NIVELES[v].grados[v === 'inicial' ? 2 : 0].id;
        a.areas = C.AREAS_NIVEL[v].filter(([, on]) => on).map(([id]) => id);
        a.conductaEscala = 'numerica';
      } else {
        a[campo] = v;
      }
      guardar();
      irPaso(1);
      return;
    }
    if (e.target.closest('[data-sig]')) irPaso(2);
  };
}

// =====================================================================
// Paso 2: estudiantes
// =====================================================================
function pasoEstudiantes(cont) {
  const a = S.aula;
  const filas = a.estudiantes.map((e, i) => `<tr data-id="${e.id}">
    <td class="n">${i + 1}</td>
    <td><input data-c="apellidos" value="${esc(e.apellidos)}" placeholder="Apellidos"></td>
    <td><input data-c="nombres" value="${esc(e.nombres)}" placeholder="Nombres"></td>
    <td style="width:120px"><select data-c="sexo" class="${e.sexo ? '' : 'adiv'}"><option value="">¿?</option><option value="M" ${e.sexo === 'M' ? 'selected' : ''}>Hombre</option><option value="F" ${e.sexo === 'F' ? 'selected' : ''}>Mujer</option></select></td>
    <td style="width:80px"><input class="num" data-c="edad" value="${esc(e.edad)}" inputmode="numeric" maxlength="2" placeholder="—"></td>
    <td style="width:92px"><input class="num ${G.errorHermanos(e) ? 'error' : ''}" data-c="hermanos" value="${esc(e.hermanos)}" inputmode="numeric" maxlength="2" placeholder="—"></td>
    <td style="width:92px"><input class="num ${G.errorHermanos(e) ? 'error' : ''}" data-c="lugar" value="${esc(e.lugar)}" inputmode="numeric" maxlength="2" placeholder="—" ${G.errorHermanos(e) ? `data-tip="${esc(G.errorHermanos(e))}"` : ''}></td>
    <td><input data-c="apoderado" value="${esc(e.apoderado)}" placeholder="Opcional"></td>
    <td style="width:130px"><input data-c="celular" value="${esc(e.celular)}" inputmode="tel" maxlength="15" placeholder="Opcional"></td>
    <td style="width:44px"><button class="btn fantasma icono chico" data-quitar title="Quitar">${I.x}</button></td>
  </tr>`).join('');
  const sinSexo = a.estudiantes.filter((e) => !e.sexo).length;
  const conErrorHermanos = a.estudiantes.filter((e) => G.errorHermanos(e)).length;
  cont.innerHTML = `<div class="pagina">
    <div class="cab"><div><h1>Tus estudiantes</h1><p>Trae tu lista desde donde la tengas. No hace falta escribir uno por uno.</p></div></div>
    <div class="fuentes">
      <button class="fuente pegar" data-imp="pegar">${I.pegar}Pegar lista<small>Copia y pega, uno por línea</small></button>
      <button class="fuente excel" data-imp="excel">${I.excel}Desde Excel<small>.xlsx, .xls, .csv</small></button>
      <button class="fuente word" data-imp="word">${I.word}Desde Word<small>Tabla o lista .docx</small></button>
      <button class="fuente siagie" data-imp="siagie">${I.siagie}Desde SIAGIE<small>Nómina en Excel o PDF</small></button>
      <button class="fuente pdf" data-imp="pdf">${I.pdf}Desde PDF<small>Lista o nómina en PDF</small></button>
      <button class="fuente mano" data-imp="mano">${I.lapiz}Escribir a mano<small>Agregar una fila</small></button>
    </div>
    <div style="height:18px"></div>
    ${a.estudiantes.length ? `
      <div class="barra-grilla">
        <b>${a.estudiantes.length} estudiante${a.estudiantes.length === 1 ? '' : 's'}</b>
        ${sinSexo ? `<span class="aviso" style="padding:5px 10px">${I.alerta}<span>Falta indicar si es hombre o mujer en ${sinSexo}. Sirve para redactar bien (“tímido” o “tímida”).</span></span>` : ''}
        <span class="aviso error ${conErrorHermanos ? '' : 'hidden'}" id="aviso-hermanos" style="padding:5px 10px">${I.alerta}<span>Revisa los números en rojo: el lugar que ocupa no puede ser mayor que el número de hermanos.</span></span>
        <span style="flex:1"></span>
        <button class="btn chico" data-ordenar>${I.orden}Ordenar A–Z</button>
        <button class="btn chico peligro" data-vaciar>${I.basura}Quitar todos</button>
      </div>
      <div class="marco-tabla"><table class="tabla-est">
        <thead><tr><th>N.°</th><th>Apellidos</th><th>Nombres</th><th>Sexo</th><th>Edad</th>
          <th data-tip="${esc(TIP.hermanos)}">Hermanos (total) ${ICONO_INFO}</th><th data-tip="${esc(TIP.lugar)}">Lugar ${ICONO_INFO}</th>
          <th data-tip="${esc(TIP.contacto)}">Padre, madre o apoderado ${ICONO_INFO}</th><th data-tip="${esc(TIP.contacto)}">Celular ${ICONO_INFO}</th><th></th></tr></thead>
        <tbody>${filas}</tbody></table></div>
      <p class="muted small">La edad, los hermanos y el lugar que ocupa son opcionales: si los dejas vacíos, quedan en blanco en la ficha para llenarlos a mano. En «Hermanos» va cuántos son en total, contando al estudiante (hijo único = 1). El contacto de los padres también es opcional.</p>`
    : `<div class="tarjeta vacio"><p><b>Aún no hay estudiantes en esta aula.</b></p><p>Elige arriba de dónde traer tu lista.</p></div>`}
    <div class="pie-paso"><button class="btn" data-ant>${I.izq} Tu aula</button>${a.estudiantes.length ? `<button class="btn pri grande" data-sig>Siguiente: llenar fichas ${I.der}</button>` : ''}</div>
  </div>`;

  cont.onclick = async (e) => {
    const imp = e.target.closest('[data-imp]');
    if (imp) return importar(imp.dataset.imp);
    if (e.target.closest('[data-ant]')) return irPaso(1);
    if (e.target.closest('[data-sig]')) return irPaso(3);
    if (e.target.closest('[data-ordenar]')) {
      a.estudiantes.sort((x, y) => G.nombreLista(x).localeCompare(G.nombreLista(y), 'es', { sensitivity: 'base' }));
      guardar(); return irPaso(2);
    }
    if (e.target.closest('[data-vaciar]')) {
      if (await confirmar('¿Quitar a todos los estudiantes?', 'Se borrará la lista y lo que hayas llenado en sus fichas.', 'Quitar todos', true)) {
        a.estudiantes = []; guardar(); irPaso(2);
      }
      return;
    }
    const q = e.target.closest('[data-quitar]');
    if (q) {
      const id = q.closest('tr').dataset.id;
      a.estudiantes = a.estudiantes.filter((x) => x.id !== id);
      guardar(); irPaso(2);
    }
  };
  cont.oninput = (e) => {
    const c = e.target.dataset.c;
    if (!c) return;
    const est = a.estudiantes.find((x) => x.id === e.target.closest('tr').dataset.id);
    let v = e.target.value;
    if (['edad', 'hermanos', 'lugar'].includes(c)) { v = v.replace(/\D/g, '').slice(0, 2); e.target.value = v; }
    if (c === 'celular') { v = v.replace(/[^\d +]/g, '').slice(0, 15); e.target.value = v; }
    est[c] = v;
    if (c === 'sexo') e.target.classList.toggle('adiv', !v);
    if (c === 'hermanos' || c === 'lugar') {
      const err = G.errorHermanos(est);
      const tr = e.target.closest('tr');
      for (const inp of $$('[data-c="hermanos"], [data-c="lugar"]', tr)) inp.classList.toggle('error', !!err);
      const lug = $('[data-c="lugar"]', tr);
      if (err) lug.dataset.tip = err; else delete lug.dataset.tip;
      if (err) mostrarTip(lug, err); else ocultarTip();
      $('#aviso-hermanos')?.classList.toggle('hidden', !a.estudiantes.some((x) => G.errorHermanos(x)));
    }
    guardar();
  };
}

// ---------------------------------------------------------------- Importar
async function importar(tipo) {
  if (tipo === 'mano') {
    S.aula.estudiantes.push(G.nuevoEstudiante());
    guardar();
    irPaso(2);
    setTimeout(() => { const ins = $$('.tabla-est tbody tr:last-child input'); ins[0]?.focus(); }, 30);
    return;
  }
  if (tipo === 'pegar') return modalPegar();
  const filtros = {
    excel: [{ name: 'Hojas de cálculo', extensions: ['xlsx', 'xls', 'xlsm', 'csv', 'ods'] }],
    word: [{ name: 'Documentos de Word', extensions: ['docx', 'doc'] }],
    siagie: [{ name: 'Nómina del SIAGIE (Excel o PDF)', extensions: ['xls', 'xlsx', 'pdf', 'htm', 'html'] }],
    pdf: [{ name: 'PDF', extensions: ['pdf'] }],
  }[tipo];
  const titulo = { excel: 'Elige tu lista en Excel', word: 'Elige tu lista en Word', siagie: 'Elige la nómina descargada del SIAGIE', pdf: 'Elige la lista en PDF' }[tipo];
  const ruta = await api.archivo.elegir({ titulo, filtros: [...filtros, { name: 'Todos los archivos', extensions: ['*'] }] });
  if (!ruta) return;
  const espera = modalEspera('Leyendo la lista…');
  const r = await api.archivo.leerLista(ruta);
  espera.cerrar();
  if (r.error) return toast(r.error, { error: true });
  const nombre = ruta.split(/[\\/]/).pop();
  revisarImportacion(r, nombre);
}

function modalPegar() {
  const m = modal(`
    <div class="modal-cab"><h2>Pegar la lista de estudiantes</h2></div>
    <div class="modal-cuerpo">
      <p class="muted" style="margin-top:0">Copia la lista desde Excel, Word, el SIAGIE, WhatsApp o donde la tengas, y pégala aquí (Ctrl + V). Un estudiante por línea.</p>
      <textarea class="input" id="txt-pegar" placeholder="PUMA CONDORI, Yeni Maribel&#10;COAQUIRA ARCE, Franco Javier&#10;VILCA MEDINA, Antonella&#10;…"></textarea>
    </div>
    <div class="modal-pie"><button class="btn" data-cerrar>Cancelar</button><button class="btn pri" data-ok>Continuar</button></div>`, { clase: 'medio' });
  const ta = $('#txt-pegar', m.el);
  setTimeout(() => ta.focus(), 30);
  $('[data-ok]', m.el).onclick = () => {
    if (!ta.value.trim()) return ta.focus();
    m.cerrar();
    revisarImportacion({ tipo: 'texto', texto: ta.value }, 'texto pegado');
  };
}

function revisarImportacion(fuente, origen) {
  let hoja = 0;
  const hojas = fuente.hojas && fuente.hojas.length > 1 ? fuente.hojas : null;
  const fuenteHoja = () => (hojas ? { tipo: 'tabla', filas: hojas[hoja].filas } : fuente);
  let an = Imp.analizarFuente(fuenteHoja());
  // Si la primera hoja no tiene nombres, buscar la que sí
  if (hojas) {
    let mejor = 0; let mejorN = -1;
    hojas.forEach((h, i) => {
      const t = Imp.analizarFuente({ tipo: 'tabla', filas: h.filas });
      const n = Imp.construirEstudiantes(t.rows, t.mapping).length;
      if (n > mejorN) { mejorN = n; mejor = i; }
    });
    hoja = mejor;
    an = Imp.analizarFuente(fuenteHoja());
  }
  let orden = 'auto';
  const reemplazar = { v: S.aula.estudiantes.length === 0 };
  let lista = [];
  let excluidos = new Set();

  const m = modal('', { clase: 'ancho' });
  const pintar = () => {
    lista = Imp.construirEstudiantes(an.rows, an.mapping, { orden });
    const multi = an.ancho > 1;
    const usaCompleto = an.mapping.includes('completo') || (!an.mapping.some((t) => ['apellidos', 'paterno', 'materno'].includes(t)) && an.mapping.includes('nombres'));
    const muestra = an.rows.slice(0, 6);
    const incl = lista.filter((_, i) => !excluidos.has(i)).length;
    m.el.innerHTML = `
      <div class="modal-cab"><h2>Revisa la lista antes de agregarla</h2><button class="btn fantasma icono" data-cerrar>${I.x}</button></div>
      <div class="modal-cuerpo">
        <p class="muted" style="margin:0 0 10px">Se encontraron <b style="color:var(--text)">${lista.length} estudiantes</b> en «${esc(origen)}». Quita la marca a las filas que no sean estudiantes.</p>
        ${hojas ? `<div class="campo" style="margin-bottom:10px"><span class="lbl">Hoja del Excel</span><div class="seg" data-hoja>${hojas.map((h, i) => `<button class="${i === hoja ? 'on' : ''}" data-v="${i}">${esc(h.nombre)}</button>`).join('')}</div></div>` : ''}
        ${multi ? `<div class="campo"><span class="lbl">¿Qué hay en cada columna?</span>
          <div class="mapeo"><table><thead><tr>${an.mapping.map((t, i) => `<th><select data-col="${i}" class="${t !== 'ignorar' ? 'usado' : ''}">${Imp.TIPOS_COLUMNA.map((o) => `<option value="${o.v}" ${o.v === t ? 'selected' : ''}>${o.l}</option>`).join('')}</select></th>`).join('')}</tr></thead>
          <tbody>${an.header ? `<tr>${an.header.map((h) => `<td><b>${esc(h)}</b></td>`).join('')}</tr>` : ''}${muestra.map((r) => `<tr>${an.mapping.map((_, i) => `<td>${esc(r[i] ?? '')}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>` : ''}
        ${usaCompleto ? `<div class="campo" style="margin-bottom:10px"><span class="lbl">Orden de los nombres en tu lista</span>
          <div class="seg" data-orden><button class="${orden === 'auto' ? 'on' : ''}" data-v="auto">Detectar solo</button><button class="${orden === 'apellidos' ? 'on' : ''}" data-v="apellidos">Primero apellidos</button><button class="${orden === 'nombres' ? 'on' : ''}" data-v="nombres">Primero nombres</button></div></div>` : ''}
        ${lista.length ? `<div class="marco-tabla" style="max-height:38vh"><table class="tabla-est">
          <thead><tr><th style="width:40px"><input type="checkbox" data-todos ${excluidos.size ? '' : 'checked'}></th><th>N.°</th><th>Apellidos</th><th>Nombres</th><th>Sexo</th><th>Edad</th></tr></thead>
          <tbody>${lista.map((e, i) => `<tr><td style="text-align:center"><input type="checkbox" data-inc="${i}" ${excluidos.has(i) ? '' : 'checked'}></td><td class="n">${i + 1}</td>
            <td style="padding:7px 8px">${esc(e.apellidos) || '<span class="muted">—</span>'}</td><td style="padding:7px 8px">${esc(e.nombres)}</td>
            <td style="padding:7px 8px" class="${e.sexoAdivinado ? 'muted' : ''}">${e.sexo === 'F' ? 'Mujer' : e.sexo === 'M' ? 'Hombre' : '¿?'}${e.sexoAdivinado && e.sexo ? ' <span class="small">(por el nombre)</span>' : ''}</td>
            <td style="padding:7px 8px">${esc(e.edad) || '<span class="muted">—</span>'}</td></tr>`).join('')}</tbody></table></div>`
        : `<div class="aviso">${I.alerta}<div>No se reconocieron nombres. ${multi ? 'Indica arriba en qué columna están los apellidos y nombres.' : 'Revisa que haya un estudiante por línea.'}</div></div>`}
      </div>
      <div class="modal-pie">
        ${S.aula.estudiantes.length ? `<label class="switch izq"><input type="checkbox" data-reemplazar ${reemplazar.v ? 'checked' : ''}>Reemplazar la lista actual (${S.aula.estudiantes.length})</label>` : '<span class="izq"></span>'}
        <button class="btn" data-cerrar>Cancelar</button>
        <button class="btn pri" data-ok ${incl ? '' : 'disabled'}>Agregar ${incl} estudiante${incl === 1 ? '' : 's'}</button>
      </div>`;
  };
  pintar();
  m.el.onchange = (e) => {
    const col = e.target.dataset.col;
    if (col !== undefined) { an.mapping[Number(col)] = e.target.value; excluidos = new Set(); pintar(); return; }
    if (e.target.dataset.inc !== undefined) {
      const i = Number(e.target.dataset.inc);
      if (e.target.checked) excluidos.delete(i); else excluidos.add(i);
      const incl = lista.length - excluidos.size;
      const ok = $('[data-ok]', m.el);
      ok.disabled = !incl;
      ok.textContent = `Agregar ${incl} estudiante${incl === 1 ? '' : 's'}`;
      return;
    }
    if (e.target.matches('[data-todos]')) {
      excluidos = e.target.checked ? new Set() : new Set(lista.map((_, i) => i));
      pintar(); return;
    }
    if (e.target.matches('[data-reemplazar]')) reemplazar.v = e.target.checked;
  };
  m.el.onclick = (e) => {
    const o = e.target.closest('[data-orden] button');
    if (o) { orden = o.dataset.v; pintar(); return; }
    const h = e.target.closest('[data-hoja] button');
    if (h) { hoja = Number(h.dataset.v); an = Imp.analizarFuente(fuenteHoja()); excluidos = new Set(); pintar(); return; }
    if (e.target.closest('[data-ok]')) {
      const nuevos = lista.filter((_, i) => !excluidos.has(i)).map((x) => G.nuevoEstudiante({
        apellidos: x.apellidos, nombres: x.nombres, sexo: x.sexo, edad: x.edad, hermanos: x.hermanos, lugar: x.lugar,
        apoderado: x.apoderado || "", celular: x.celular || "",
      }));
      if (reemplazar.v) S.aula.estudiantes = nuevos; else S.aula.estudiantes.push(...nuevos);
      guardar();
      m.cerrar();
      toast(`Se agregaron ${nuevos.length} estudiantes.`);
      irPaso(2);
    }
  };
}

// =====================================================================
// Paso 3: llenar fichas (tabla masiva)
// =====================================================================
function columnas() {
  const a = S.aula;
  const cols = [];
  for (const id of G.areasDeAula(a)) cols.push({ g: 'Logros de aprendizaje', k: 'logro:' + id, t: CORTO[id] || id, titulo: C.AREAS[id].nombre, tipo: 'logro' });
  cols.push({ g: 'Lectura (opcional)', k: 'lectora', t: 'Comprensión', titulo: 'Nivel de comprensión lectora', tipo: 'lectora', tip: TIP.lectora });
  cols.push({ g: 'Conducta', k: 'conducta', t: 'Nota', titulo: 'Nota de conducta', tipo: a.conductaEscala === 'numerica' ? 'numero' : 'logro', tip: TIP.conducta });
  cols.push({ g: 'Asistencia', k: 'asistencia', t: 'Asiste', titulo: 'Asiste regularmente', tipo: 'frec' });
  cols.push({ g: 'Asistencia', k: 'faltas', t: 'N.° faltas', titulo: 'Número de faltas en el año (opcional)', tipo: 'cantidad', tip: TIP.faltas });
  cols.push({ g: 'Asistencia', k: 'puntualidad', t: 'Puntual', titulo: 'Llega puntualmente', tipo: 'frec' });
  cols.push({ g: 'Asistencia', k: 'tardanzas', t: 'N.° tardanzas', titulo: 'Número de tardanzas en el año (opcional)', tipo: 'cantidad', tip: TIP.faltas });
  cols.push({ g: 'Asistencia', k: 'justifica', t: 'Justifica', titulo: 'Justifica faltas y tardanzas', tipo: 'frec' });
  cols.push({ g: 'Familia', k: 'viveCon', t: 'Vive con', titulo: 'Madre · Padre · Otro familiar o cuidador', tipo: 'vive' });
  cols.push({ g: 'Familia', k: 'participa', t: 'Participa', titulo: 'La familia participa de las actividades', tipo: 'frec' });
  cols.push({ g: 'Familia', k: 'comunicacion', t: 'Comunicación', titulo: 'Comunicación fluida docente–familia', tipo: 'frec' });
  cols.push({ g: 'Familia', k: 'situacion', t: '¿Le afectó?', titulo: 'La situación familiar ha afectado su desenvolvimiento', tipo: 'sit' });
  cols.push({ g: 'Familia', k: 'apoyo', t: 'Apoyo', titulo: 'La familia brinda apoyo específico', tipo: 'frec' });
  cols.push({ g: 'Estudiante', k: 'relacion', t: 'Relación', titulo: 'Relación con sus compañeros', tipo: 'rel' });
  cols.push({ g: 'Estudiante', k: 'rasgos', t: 'Fortalezas', titulo: 'Cualidades e intereses', tipo: 'tags', lista: C.RASGOS });
  cols.push({ g: 'Estudiante', k: 'necesidades', t: 'Necesidades', titulo: 'Debilidades o necesidades', tipo: 'tags', lista: C.NECESIDADES });
  cols.push({ g: 'Estudiante', k: 'barreras', t: 'Barreras', titulo: 'Barreras educativas', tipo: 'tags', lista: C.BARRERAS });
  return cols;
}

function opcionesDe(col) {
  if (col.tipo === 'logro') return C.LOGROS.map((x) => ({ v: x.v, l: x.v, d: x.l }));
  if (col.tipo === 'frec') return C.FRECUENCIA.map((x) => ({ v: x.v, l: FREC_CORTO[x.v], d: x.l }));
  if (col.tipo === 'sit') return C.SITUACION.map((x) => ({ v: x.v, l: SIT_CORTO[x.v], d: x.l }));
  if (col.tipo === 'rel') return C.RELACION.map((x) => ({ v: x.v, l: REL_CORTO[x.v], d: x.l }));
  if (col.tipo === 'numero') return Array.from({ length: 21 }, (_, i) => String(20 - i)).map((v) => ({ v, l: v, d: Number(v) < 11 ? `${v} (desaprobada)` : v }));
  if (col.tipo === 'lectora') {
    const ini = S.aula.nivel === 'inicial';
    return C.LECTORA.map((x) => ({ v: x.v, l: ini ? x.li : x.l, d: ini ? x.li : `Nivel ${x.l.toLowerCase()}` }));
  }
  return [];
}

function valor(est, k) {
  if (k.startsWith('logro:')) return est.logros[k.slice(6)] || '';
  return est[k];
}
function asignar(est, k, v) {
  if (k.startsWith('logro:')) { if (v) est.logros[k.slice(6)] = v; else delete est.logros[k.slice(6)]; return; }
  est[k] = v;
}

function claseValor(col, v) {
  if (!v) return 'vacio';
  if (col.tipo === 'logro') return 'v-' + v;
  if (col.tipo === 'numero') return 'v-' + G.bandaConducta(v, 'numerica');
  if (col.tipo === 'frec') return v === 'C' ? 'v-Cx' : 'v-' + v;
  if (col.tipo === 'sit') return v === 'N' ? 'v-S' : 'v-Cx';
  if (col.tipo === 'rel') return { MB: 'v-S', B: 'v-S', R: 'v-O', D: 'v-Cx' }[v];
  if (col.tipo === 'lectora') return { CR: 'v-S', IN: 'v-S', LI: 'v-O', NL: 'v-Cx' }[v];
  return '';
}

function celdaHTML(est, col) {
  const v = valor(est, col.k);
  if (col.tipo === 'vive') {
    const vc = est.viveCon || {};
    return `<span class="vive">${[['madre', 'M', 'Madre'], ['padre', 'P', 'Padre'], ['otro', 'O', 'Otro familiar o cuidador']]
      .map(([k, l, t]) => `<button class="${vc[k] ? 'on' : ''}" data-vive="${k}" title="${t}">${l}</button>`).join('')}</span>`;
  }
  if (col.tipo === 'tags') {
    const ids = v || [];
    const nombres = ids.map((id) => col.lista.find((x) => x.id === id)?.l).filter(Boolean);
    const txt = nombres.length ? (nombres.length > 1 ? `${nombres[0]} +${nombres.length - 1}` : nombres[0]) : 'Elegir…';
    return `<button class="tags-btn ${nombres.length ? '' : 'vacio'}" data-tags="${col.k}" title="${esc(nombres.join(', ') || col.titulo)}">${esc(txt)}</button>`;
  }
  if (col.tipo === 'cantidad') {
    return `<input class="cel cant" data-cant="${col.k}" value="${esc(v ?? '')}" inputmode="numeric" maxlength="3" placeholder="—" title="${esc(col.titulo)}">`;
  }
  const ops = opcionesDe(col);
  return `<select class="cel ${col.tipo === 'logro' ? 'logro' : col.tipo === 'numero' ? '' : 'ancho'} ${claseValor(col, v)}" data-k="${col.k}" title="${esc(col.titulo)}">
    <option value="">—</option>${ops.map((o) => `<option value="${o.v}" ${String(v) === o.v ? 'selected' : ''}>${esc(o.l)}</option>`).join('')}</select>`;
}

function pasoLlenar(cont) {
  const a = S.aula;
  const cols = columnas();
  const grupos = [];
  for (const c of cols) {
    const g = grupos[grupos.length - 1];
    if (g && g.g === c.g) g.n++; else grupos.push({ g: c.g, n: 1 });
  }
  const q = S.buscar.trim().toLowerCase();
  const visibles = a.estudiantes.map((e, i) => ({ e, i })).filter(({ e }) => !q || G.nombreLista(e).toLowerCase().includes(q));
  const filas = visibles.map(({ e, i }) => `<tr data-id="${e.id}" class="${S.sel.has(e.id) ? 'sel' : ''}">
      <td class="fijo" style="width:36px;text-align:center"><input type="checkbox" data-selec ${S.sel.has(e.id) ? 'checked' : ''}></td>
      <td class="fijo2 nombre" title="${esc(G.nombreLista(e))}">${i + 1}. ${esc(G.nombreLista(e))}</td>
      <td><button class="sexo-btn ${e.sexo || 'x'}" data-sexo title="${e.sexo === 'F' ? 'Mujer' : e.sexo === 'M' ? 'Hombre' : 'Indica si es hombre o mujer'} (clic para cambiar)">${SEXO_LETRA(e.sexo)}</button></td>
      ${cols.map((c) => `<td data-col="${c.k}">${celdaHTML(e, c)}</td>`).join('')}
      <td><button class="btn chico sec" data-ver title="Ver y editar la ficha">${I.ojo}Ficha</button></td>
    </tr>`).join('');
  const nSel = S.sel.size;
  cont.innerHTML = `<div class="pagina ancha">
    <section class="rapido">
      <div class="txt"><h2>${I.rayo.replace('<svg', '<svg style="width:18px;height:18px;vertical-align:-3px;color:var(--warn)"')} Llenado rápido</h2>
        <p>Elige el nivel de logro que tiene la mayoría de tu aula. Se llenan todas las fichas de una vez; después cambias solo a los que son distintos.</p></div>
      <div class="perfiles">${C.LOGROS.map((l) => `<button class="perfil" data-perfil="${l.v}"><span class="le ${l.v}">${l.v}</span><span>Todos con<small>${l.l.toLowerCase()}</small></span></button>`).join('')}</div>
    </section>
    <div class="barra-grilla">
      <input class="input buscar" data-buscar placeholder="Buscar estudiante…" value="${esc(S.buscar)}">
      <span class="muted small">${nSel ? `<b style="color:var(--primary)">${nSel} seleccionado${nSel === 1 ? '' : 's'}</b> · Usa ▾ en una columna para poner el mismo valor solo a ellos.` : 'Consejo: usa ▾ en el título de una columna para poner el mismo valor a todos.'}</span>
      ${nSel ? '<button class="btn chico" data-limpiar-sel>Quitar selección</button>' : ''}
      <span style="flex:1"></span>
      <button class="btn pri" data-sig>Revisar y descargar ${I.der}</button>
    </div>
    <div class="grilla-marco" id="grilla-marco"><table class="grilla">
      <thead>
        <tr class="g"><th class="fijo" rowspan="1"></th><th class="fijo2"></th><th></th>${grupos.map((g) => `<th colspan="${g.n}">${g.g}</th>`).join('')}<th></th></tr>
        <tr class="c"><th class="fijo"><input type="checkbox" data-selec-todos ${nSel && nSel === a.estudiantes.length ? 'checked' : ''} title="Seleccionar todos"></th>
          <th class="fijo2" style="text-align:left;padding-left:8px">Estudiante</th><th title="Hombre / Mujer">Sexo</th>
          ${cols.map((c) => `<th ${c.tip ? `data-tip="${esc(c.tip)}"` : `title="${esc(c.titulo)}"`}><span class="colhead">${esc(c.t)}${c.tip ? ICONO_INFO : ''}${c.tipo === 'cantidad' ? '' : `<button data-colmenu="${c.k}" title="Poner a todos">▾</button>`}</span></th>`).join('')}
          <th></th></tr>
      </thead>
      <tbody>${filas}</tbody>
    </table></div>
  </div>`;

  const marco = $('#grilla-marco');
  if (S._scroll) { marco.scrollTop = S._scroll.t; marco.scrollLeft = S._scroll.l; S._scroll = null; }

  cont.onchange = (e) => {
    const tr = e.target.closest('tr[data-id]');
    if (e.target.matches('[data-selec-todos]')) {
      if (e.target.checked) a.estudiantes.forEach((x) => S.sel.add(x.id)); else S.sel.clear();
      return repintarLlenar();
    }
    if (!tr) return;
    const est = a.estudiantes.find((x) => x.id === tr.dataset.id);
    if (e.target.matches('[data-selec]')) {
      if (e.target.checked) S.sel.add(est.id); else S.sel.delete(est.id);
      return repintarLlenar();
    }
    const k = e.target.dataset.k;
    if (k) {
      asignar(est, k, e.target.value);
      const col = cols.find((c) => c.k === k);
      e.target.className = `cel ${col.tipo === 'logro' ? 'logro' : col.tipo === 'numero' ? '' : 'ancho'} ${claseValor(col, e.target.value)}`;
      guardar();
    }
  };
  cont.oninput = (e) => {
    const cant = e.target.dataset.cant;
    if (cant) {
      const v = e.target.value.replace(/\D/g, '').slice(0, 3);
      e.target.value = v;
      const est = a.estudiantes.find((x) => x.id === e.target.closest('tr').dataset.id);
      est[cant] = v;
      guardar();
      return;
    }
    if (e.target.matches('[data-buscar]')) {
      S.buscar = e.target.value;
      clearTimeout(S._tb);
      S._tb = setTimeout(() => { repintarLlenar(); const b = $('[data-buscar]'); b.focus(); b.setSelectionRange(b.value.length, b.value.length); }, 200);
    }
  };
  cont.onclick = async (e) => {
    const perfil = e.target.closest('[data-perfil]');
    if (perfil) return aplicarPerfil(perfil.dataset.perfil);
    if (e.target.closest('[data-sig]')) return irPaso(4);
    if (e.target.closest('[data-limpiar-sel]')) { S.sel.clear(); return repintarLlenar(); }
    const cm = e.target.closest('[data-colmenu]');
    if (cm) return menuColumna(cm, cols.find((c) => c.k === cm.dataset.colmenu));
    const tr = e.target.closest('tr[data-id]');
    if (!tr) return;
    const est = a.estudiantes.find((x) => x.id === tr.dataset.id);
    const vv = e.target.closest('[data-vive]');
    if (vv) {
      est.viveCon[vv.dataset.vive] = !est.viveCon[vv.dataset.vive];
      vv.classList.toggle('on', est.viveCon[vv.dataset.vive]);
      return guardar();
    }
    const sx = e.target.closest('[data-sexo]');
    if (sx) {
      est.sexo = est.sexo === 'M' ? 'F' : 'M';
      sx.className = `sexo-btn ${est.sexo}`;
      sx.textContent = SEXO_LETRA(est.sexo);
      return guardar();
    }
    const tg = e.target.closest('[data-tags]');
    if (tg) return menuTags(tg, est, cols.find((c) => c.k === tg.dataset.tags));
    if (e.target.closest('[data-ver]')) { S.actual = est.id; return irPaso(4); }
  };
}

function repintarLlenar() {
  const m = $('#grilla-marco');
  if (m) S._scroll = { t: m.scrollTop, l: m.scrollLeft };
  pasoLlenar($('#contenido'));
}

async function aplicarPerfil(v) {
  const a = S.aula;
  const p = C.PERFILES[v];
  const conDatos = a.estudiantes.some((e) => Object.keys(e.logros).length || e.asistencia);
  const objetivo = S.sel.size ? a.estudiantes.filter((e) => S.sel.has(e.id)) : a.estudiantes;
  const ok = await confirmar(
    `¿Llenar ${S.sel.size ? `${objetivo.length} fichas seleccionadas` : `las ${objetivo.length} fichas`} con “${C.LOGRO_LABEL[v]}”?`,
    `Se pondrá ${v} en todas las áreas, la nota de conducta, la asistencia, los datos de la familia y la relación con sus compañeros. ${conDatos ? 'Lo que ya marcaste en esas fichas se reemplazará. ' : ''}Las cualidades, necesidades y textos que editaste a mano se conservan.`,
    'Sí, llenar');
  if (!ok) return;
  for (const e of objetivo) {
    for (const id of G.areasDeAula(a)) e.logros[id] = p.logro;
    e.conducta = p.conducta[a.conductaEscala];
    Object.assign(e, { asistencia: p.asistencia, puntualidad: p.puntualidad, justifica: p.justifica, participa: p.participa, comunicacion: p.comunicacion, situacion: p.situacion, apoyo: p.apoyo, relacion: p.relacion });
    if (!e.viveCon.madre && !e.viveCon.padre && !e.viveCon.otro) e.viveCon = { madre: true, padre: true, otro: false };
    if (!e.barreras.length) e.barreras = [v === 'C' ? 'ritmo' : 'ninguna'];
  }
  guardar();
  repintarLlenar();
  toast(`Listo: ${objetivo.length} fichas llenadas. Ahora cambia solo a los estudiantes que son distintos.`);
}

// ---------------------------------------------------------------- menús flotantes
function abrirPop(ancla, html) {
  cerrarPop();
  const pop = $('#pop');
  pop.innerHTML = `<div class="popover">${html}</div>`;
  const el = pop.firstElementChild;
  const r = ancla.getBoundingClientRect();
  const w = el.offsetWidth; const h = el.offsetHeight;
  let x = Math.min(r.left, window.innerWidth - w - 10);
  let y = r.bottom + 6;
  if (y + h > window.innerHeight - 10) y = Math.max(10, r.top - h - 6);
  el.style.left = Math.max(10, x) + 'px';
  el.style.top = y + 'px';
  setTimeout(() => document.addEventListener('mousedown', fueraPop), 0);
  return el;
}
function fueraPop(e) { if (!e.target.closest('#pop')) cerrarPop(); }
function cerrarPop() {
  const pop = $('#pop');
  if (pop) pop.innerHTML = '';
  document.removeEventListener('mousedown', fueraPop);
}
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    if ($('#pop')?.innerHTML) return cerrarPop();
    const f = $('#capa-modal .fondo:last-child');
    if (f && f._cerrar && !f.dataset.fijo) f._cerrar();
  }
});

function objetivoMasivo(alcance) {
  return alcance === 'sel' ? S.aula.estudiantes.filter((e) => S.sel.has(e.id)) : S.aula.estudiantes;
}

function menuColumna(ancla, col) {
  const nSel = S.sel.size;
  let alcance = nSel ? 'sel' : 'todos';
  const alc = () => `<div class="alcance seg">${nSel ? `<button class="${alcance === 'sel' ? 'on' : ''}" data-alc="sel">Seleccionados (${nSel})</button>` : ''}<button class="${alcance === 'todos' ? 'on' : ''}" data-alc="todos">Todos (${S.aula.estudiantes.length})</button></div>`;
  let cuerpo;
  if (col.tipo === 'vive') {
    cuerpo = `<div class="op-lista">
      <button data-vv="mp">Madre y padre</button><button data-vv="m">Solo madre</button><button data-vv="p">Solo padre</button><button data-vv="o">Otro familiar o cuidador</button><button data-vv="">Vaciar</button></div>`;
  } else if (col.tipo === 'tags') {
    cuerpo = `<div class="op-lista">${col.lista.map((t) => `<button data-add="${t.id}">+ ${esc(t.l)}</button>`).join('')}</div><div class="sep"></div>
      <div class="op-lista"><button data-add="__vaciar">Quitar todas</button></div>`;
  } else {
    cuerpo = `<div class="op-lista">${opcionesDe(col).map((o) => `<button data-pon="${o.v}">${col.tipo === 'logro'
      ? `<span class="le ${o.v}" style="min-width:34px;text-align:center;border-radius:6px;padding:2px 4px;font-weight:700">${esc(o.l)}</span>${esc(o.d)}`
      : `<b>${esc(o.d)}</b>`}</button>`).join('')}
      <button data-pon="">— Vaciar</button></div>`;
  }
  const el = abrirPop(ancla, `<h4>${esc(col.titulo)}</h4>${alc()}${cuerpo}`);
  el.onclick = (e) => {
    const al = e.target.closest('[data-alc]');
    if (al) { alcance = al.dataset.alc; $$('[data-alc]', el).forEach((b) => b.classList.toggle('on', b === al)); return; }
    const objetivo = objetivoMasivo(alcance);
    const pon = e.target.closest('[data-pon]');
    const vv = e.target.closest('[data-vv]');
    const add = e.target.closest('[data-add]');
    if (pon) objetivo.forEach((x) => asignar(x, col.k, pon.dataset.pon));
    else if (vv) {
      const v = vv.dataset.vv;
      objetivo.forEach((x) => { x.viveCon = { madre: v.includes('m'), padre: v.includes('p'), otro: v === 'o' }; });
    } else if (add) {
      const id = add.dataset.add;
      objetivo.forEach((x) => {
        if (id === '__vaciar') x[col.k] = [];
        else if (!x[col.k].includes(id)) {
          if (col.k === 'barreras') x[col.k] = id === 'ninguna' ? ['ninguna'] : x[col.k].filter((b) => b !== 'ninguna').concat(id);
          else x[col.k].push(id);
        }
      });
    } else return;
    cerrarPop();
    guardar();
    repintarLlenar();
    toast(`Aplicado a ${objetivo.length} estudiante${objetivo.length === 1 ? '' : 's'}.`);
  };
}

function menuTags(ancla, est, col) {
  const pintar = () => `<h4>${esc(col.titulo)} · ${esc(est.nombres || G.nombreLista(est))}</h4><div class="op-lista">${col.lista.map((t) => `<label><input type="checkbox" data-t="${t.id}" ${est[col.k].includes(t.id) ? 'checked' : ''}>${esc(t.l)}</label>`).join('')}</div>`;
  const el = abrirPop(ancla, pintar());
  el.onchange = (e) => {
    const id = e.target.dataset.t;
    if (!id) return;
    let l = est[col.k].filter((x) => x !== id);
    if (e.target.checked) {
      if (col.k === 'barreras') l = id === 'ninguna' ? ['ninguna'] : l.filter((x) => x !== 'ninguna').concat(id);
      else l.push(id);
    }
    est[col.k] = l;
    if (col.k === 'barreras') $$('input[data-t]', el).forEach((i) => { i.checked = l.includes(i.dataset.t); });
    guardar();
    const td = ancla.closest('td');
    td.innerHTML = celdaHTML(est, col);
  };
}

// =====================================================================
// Paso 4: revisar y descargar
// =====================================================================
function pasoRevisar(cont) {
  const a = S.aula;
  if (!S.actual || !a.estudiantes.some((e) => e.id === S.actual)) S.actual = a.estudiantes[0]?.id;
  const conFalta = a.estudiantes.filter((e) => G.pendientes(e, a).length).length;
  cont.innerHTML = `<div class="pagina ancha">
    <section class="tarjeta descargas">
      <h2>Descargar todo el aula<br><span class="muted small" style="font-weight:400">${a.estudiantes.length} fichas${conFalta ? ` · ${conFalta} con datos por completar` : ''}</span></h2>
      <button class="btn" data-exp="pdf-uno"><span class="ext pdf">PDF</span><span>Un solo PDF<small>Todas las fichas juntas</small></span></button>
      <button class="btn" data-exp="docx-uno"><span class="ext doc">W</span><span>Un solo Word<small>Todas las fichas juntas</small></span></button>
      <button class="btn" data-exp="pdf-varios"><span class="ext pdf">PDF</span><span>Un PDF por estudiante<small>En una carpeta</small></span></button>
      <button class="btn" data-exp="docx-varios"><span class="ext doc">W</span><span>Un Word por estudiante<small>En una carpeta</small></span></button>
    </section>
    <section class="tarjeta traspaso">
      <div class="tr-ic">${I.enviar}</div>
      <div class="tr-txt"><b>¿Otro docente recibirá a tus estudiantes el próximo año?</b>
        <span class="muted small">Entrégale, junto con las fichas, el archivo de traspaso. Si usa MK Docente Studio, verá tus fichas y el resumen de alertas del aula.</span></div>
      <button class="btn" data-ir-resumen>${I.grafico}Resumen del aula</button>
      <button class="btn" data-traspaso>${I.descarga}Guardar archivo de traspaso</button>
    </section>
    <div class="revisar">
      <aside class="tarjeta lista-rev" id="lista-rev">${listaRevHTML()}</aside>
      <section class="tarjeta visor">
        <div class="visor-barra">
          <button class="btn icono chico" data-mov="-1" title="Anterior">${I.izq}</button>
          <button class="btn icono chico" data-mov="1" title="Siguiente">${I.der}</button>
          <span class="nombre" id="visor-nombre"></span>
          <button class="btn chico" data-zoom="-1" title="Alejar">−</button><button class="btn chico" data-zoom="1" title="Acercar">+</button>
          <button class="btn chico" data-exp="docx-actual"><span class="ext doc">W</span>Esta ficha</button>
          <button class="btn chico" data-exp="pdf-actual"><span class="ext pdf">PDF</span>Esta ficha</button>
        </div>
        <div class="ayuda-edicion">${I.lapiz.replace('<svg', '<svg style="width:16px;height:16px"')}<span>Haz clic en cualquier texto de la ficha para cambiarlo. También puedes marcar las casillas, las <b>X</b> y las notas con un clic.</span></div>
        <div class="papel-marco" id="papel-marco"><div class="papel" id="papel"></div></div>
      </section>
    </div>
  </div>`;
  pintarFicha();
  conectarEdicion($('#papel'));

  cont.onclick = async (e) => {
    const ex = e.target.closest('[data-exp]');
    if (ex) return exportar(ex.dataset.exp);
    if (e.target.closest('[data-traspaso]')) return guardarTraspaso();
    if (e.target.closest('[data-ir-resumen]')) return irPaso('resumen');
    const mv = e.target.closest('[data-mov]');
    if (mv) {
      const i = a.estudiantes.findIndex((x) => x.id === S.actual);
      const n = a.estudiantes[i + Number(mv.dataset.mov)];
      if (n) { S.actual = n.id; pintarFicha(); actualizarListaRev(); }
      return;
    }
    const z = e.target.closest('[data-zoom]');
    if (z) { S.zoom = Math.min(1.6, Math.max(0.5, S.zoom + Number(z.dataset.zoom) * 0.1)); $('#papel').style.setProperty('--zoom', S.zoom); return; }
    const li = e.target.closest('[data-est]');
    if (li) { S.actual = li.dataset.est; pintarFicha(); actualizarListaRev(); }
  };
}

function listaRevHTML() {
  const a = S.aula;
  return a.estudiantes.map((e, i) => {
    const f = G.pendientes(e, a);
    return `<button data-est="${e.id}" class="${e.id === S.actual ? 'on' : ''}" title="${f.length ? 'Falta: ' + esc(f.join(', ')) : 'Ficha completa'}">
      <span class="n">${i + 1}</span><span class="nm">${esc(G.nombreLista(e))}</span><span class="estado ${f.length ? 'falta' : ''}"></span></button>`;
  }).join('');
}
function actualizarListaRev() {
  const l = $('#lista-rev');
  if (!l) return;
  const st = l.scrollTop;
  l.innerHTML = listaRevHTML();
  l.scrollTop = st;
  $('#lista-rev .on')?.scrollIntoView({ block: 'nearest' });
}

function estActual() { return S.aula.estudiantes.find((e) => e.id === S.actual); }

function pintarFicha() {
  const est = estActual();
  const papel = $('#papel');
  if (!est || !papel) return;
  const marco = $('#papel-marco');
  const st = marco.scrollTop;
  const f = G.resolverFicha(est, S.aula);
  papel.innerHTML = `<style>${FICHA_CSS}</style>${fichaHTML(f, { editable: true })}`;
  papel.style.setProperty('--zoom', S.zoom);
  $$('.ed', papel).forEach((el) => {
    const c = el.dataset.campo;
    if (est.manual && typeof est.manual[c] === 'string') el.classList.add('manual');
  });
  const i = S.aula.estudiantes.indexOf(est);
  const falta = G.pendientes(est, S.aula);
  $('#visor-nombre').innerHTML = `${i + 1}. ${esc(G.nombreLista(est))}${falta.length ? ` <span class="small" style="color:var(--warn);font-weight:600">· Falta: ${esc(falta.join(', '))}</span>` : ''}`;
  marco.scrollTop = st;
}

function conectarEdicion(papel) {
  const marco = $('#papel-marco');
  let barra = null;
  const quitarBarra = () => { barra?.remove(); barra = null; };

  papel.addEventListener('input', (e) => {
    const el = e.target.closest('.ed');
    const est = estActual();
    if (!el || !est) return;
    const c = el.dataset.campo;
    const v = el.innerText.replace(/\u00a0/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
    if (c.startsWith('obs_')) est.obs[c.slice(4)] = v;
    else { est.manual[c] = v; el.classList.add('manual'); }
    guardar();
  });
  papel.addEventListener('paste', (e) => {
    if (!e.target.closest('.ed')) return;
    e.preventDefault();
    const t = (e.clipboardData || window.clipboardData).getData('text/plain');
    document.execCommand('insertText', false, t);
  });
  papel.addEventListener('focusin', (e) => {
    const el = e.target.closest('.ed');
    const est = estActual();
    quitarBarra();
    if (!el || !est) return;
    const c = el.dataset.campo;
    if (c.startsWith('obs_') || c === 'otras') return;
    const sinVariantes = ['edad', 'hermanos', 'contacto'].includes(c);
    if (sinVariantes && est.manual[c] === undefined) return;
    barra = document.createElement('div');
    barra.className = 'mini-barra';
    barra.innerHTML = `${sinVariantes ? '' : `<button class="btn chico" data-otra title="Escribir de otra forma">${I.otra}Otra redacción</button>`}${
      est.manual[c] !== undefined ? `<button class="btn chico" data-auto title="Volver al texto automático">${I.deshacer}Texto automático</button>` : ''}`;
    marco.appendChild(barra);
    const r = el.getBoundingClientRect();
    const rm = marco.getBoundingClientRect();
    let top = r.top - rm.top + marco.scrollTop - barra.offsetHeight - 6;
    if (r.top - rm.top < barra.offsetHeight + 8) top = r.bottom - rm.top + marco.scrollTop + 6;
    barra.style.top = `${top}px`;
    barra.style.left = `${Math.max(6, r.left - rm.left + marco.scrollLeft)}px`;
    barra.addEventListener('mousedown', (ev) => ev.preventDefault());
    barra.addEventListener('click', (ev) => {
      const est2 = estActual();
      if (ev.target.closest('[data-otra]')) { est2.var[c] = (est2.var[c] || 0) + 1; delete est2.manual[c]; }
      else if (ev.target.closest('[data-auto]')) delete est2.manual[c];
      else return;
      guardar(); quitarBarra(); pintarFicha();
    });
  });
  papel.addEventListener('focusout', (e) => {
    setTimeout(() => { if (!papel.contains(document.activeElement) || !document.activeElement.closest('.ed')) quitarBarra(); }, 150);
    if (e.target.matches('[data-conducta]')) {
      const est = estActual();
      const v = e.target.value.trim().toUpperCase();
      if (est && v !== String(est.conducta ?? '')) { est.conducta = v; guardar(); pintarFicha(); actualizarListaRev(); }
    }
  });
  papel.addEventListener('keydown', (e) => {
    if (e.target.matches('[data-conducta]') && e.key === 'Enter') e.target.blur();
  });
  papel.addEventListener('click', (e) => {
    const est = estActual();
    if (!est) return;
    const set = e.target.closest('[data-set]');
    if (set) {
      const [item, v] = set.dataset.set.split(':');
      if (item === 'viveCon') est.viveCon[v] = !est.viveCon[v];
      else est[item] = est[item] === v ? '' : v;
      guardar(); pintarFicha(); actualizarListaRev();
      return;
    }
    const lg = e.target.closest('[data-logro]');
    if (lg) {
      const orden = ['AD', 'A', 'B', 'C', ''];
      const id = lg.dataset.logro;
      const act = est.logros[id] || '';
      const sig = orden[(orden.indexOf(act) + 1) % orden.length];
      asignar(est, 'logro:' + id, sig);
      guardar(); pintarFicha(); actualizarListaRev();
    }
  });
}

// ---------------------------------------------------------------- Exportar
function nombreBase() {
  const a = S.aula;
  const n = C.NIVELES[a.nivel];
  const g = a.nivel === 'inicial' ? `${a.grado} años` : `${a.grado} grado`;
  return `Fichas de trayectoria ${a.anio} - ${n.nombre} ${g}${a.seccion ? ' ' + a.seccion : ''}`;
}
function fichasPara(lista) {
  const a = S.aula;
  return lista.map((e) => {
    const i = a.estudiantes.indexOf(e);
    return { ...G.resolverFicha(e, a), archivo: `${String(i + 1).padStart(2, '0')} - ${G.nombreLista(e).replace(/,/g, '')}` };
  });
}

async function exportar(modo) {
  const a = S.aula;
  await guardarYa();
  const actual = modo.endsWith('-actual');
  const lista = actual ? [estActual()] : a.estudiantes;
  if (!lista.length || !lista[0]) return;
  const incompletas = lista.filter((e) => G.pendientes(e, a).length).length;
  if (incompletas && !actual) {
    const ok = await confirmar('Hay fichas con datos por completar',
      `${incompletas} de ${lista.length} fichas tienen campos sin marcar (los verás con un punto naranja en la lista). Esos campos saldrán en blanco para llenarlos a mano. ¿Descargar de todas formas?`,
      'Descargar igual');
    if (!ok) return;
  }
  const fichas = fichasPara(lista);
  const nombre = actual ? fichas[0].archivo : nombreBase();
  const varios = modo.endsWith('-varios');
  const espera = modalEspera(varios ? 'Preparando las fichas…' : 'Preparando el archivo…', varios);
  let r;
  try {
    if (modo.startsWith('pdf')) {
      r = varios
        ? await api.exportar.pdfVarios({ items: fichas.map((f) => ({ html: documentoPDF([f]), nombre: f.archivo })), carpeta: nombreBase() })
        : await api.exportar.pdf({ html: documentoPDF(fichas), nombre });
    } else {
      r = varios
        ? await api.exportar.docxVarios({ fichas, carpeta: nombreBase() })
        : await api.exportar.docx({ fichas, nombre });
    }
  } catch (e) {
    espera.cerrar();
    return toast('No se pudo guardar: ' + (e.message || e), { error: true });
  }
  espera.cerrar();
  if (!r || r.cancelado) return;
  const txt = r.carpeta ? `Se guardaron ${r.total} fichas en la carpeta.` : 'Archivo guardado.';
  if (!actual) setTimeout(() => { if (S.qr && !S.cafeMostrado) { S.cafeMostrado = true; abrirCafe(true); } }, 1400);
  toast(txt, {
    acciones: [
      [r.carpeta ? 'Abrir carpeta' : 'Abrir', () => api.shell.abrir(r.ruta)],
      ...(r.carpeta ? [] : [['Ver en carpeta', () => api.shell.mostrar(r.ruta)]]),
    ],
    duracion: 9000,
  });
}

// =====================================================================
// Pasar el aula al siguiente año
// =====================================================================
function siguienteGrado(nivel, grado) {
  const g = Number(grado);
  if (nivel === 'inicial') return g < 5 ? { nivel, grado: String(g + 1) } : { nivel: 'primaria', grado: '1' };
  if (nivel === 'primaria') return g < 6 ? { nivel, grado: String(g + 1) } : { nivel: 'secundaria', grado: '1' };
  if (nivel === 'secundaria') return g < 5 ? { nivel, grado: String(g + 1) } : null;
  return null;
}

// Crea (sin guardar) el aula del año siguiente con los mismos estudiantes
function crearAulaSiguiente(ori, { seccion = ori.seccion, contacto = true } = {}) {
  const sig = siguienteGrado(ori.nivel, ori.grado);
  if (!sig) return null;
  const anio = String((Number(ori.anio) || new Date().getFullYear()) + 1);
  const nueva = G.nuevaAula({
    nivel: sig.nivel, grado: sig.grado, seccion, anio, ie: ori.ie || '', docente: ori.docente || '',
    formatoNombre: ori.formatoNombre, firma: !!ori.firma, encabezado: ori.encabezado !== false,
    origen: { id: ori.id, nivel: ori.nivel, grado: String(ori.grado), seccion: ori.seccion || '', anio: ori.anio },
    ...(ori.calendario ? { calendario: CAL.normalizarConfig(ori.calendario) } : {}),
  });
  nueva.estudiantes = ori.estudiantes.map((e) => G.nuevoEstudiante({
    id: e.id, apellidos: e.apellidos, nombres: e.nombres, sexo: e.sexo,
    edad: /^\d+$/.test(String(e.edad ?? '').trim()) ? String(Number(e.edad) + 1) : '',
    ...(contacto ? { hermanos: e.hermanos, lugar: e.lugar, apoderado: e.apoderado || '', celular: e.celular || '' } : {}),
  }));
  return nueva;
}

async function pasarSiguienteAnio(id) {
  let ori;
  try { ori = migrar(await api.aulas.abrir(id)); } catch (e) { return toast('No se pudo abrir el aula: ' + e.message, { error: true }); }
  const sig = siguienteGrado(ori.nivel, ori.grado);
  if (!sig) return toast('Los estudiantes de 5.° de secundaria egresan: no hay un grado siguiente.');
  const anio = String((Number(ori.anio) || new Date().getFullYear()) + 1);
  const destino = (sec) => tituloAula({ nivel: sig.nivel, grado: sig.grado, seccion: sec, anio });
  const m = modal(`
    <div class="modal-cab"><h2>Pasar el aula a ${esc(anio)}</h2><button class="btn fantasma icono" data-cerrar>${I.x}</button></div>
    <div class="modal-cuerpo form">
      <p style="margin-top:0">Se creará una nueva aula con los <b>${ori.estudiantes.length} estudiantes</b> de ${esc(tituloAula(ori))}:</p>
      <div class="pasar-destino" id="p-dest">${I.siguiente}<span>${esc(destino(ori.seccion))}</span></div>
      <div class="fila2">
        <div class="campo"><label for="p-sec">Sección</label><input id="p-sec" class="input" value="${esc(ori.seccion)}" maxlength="20"></div>
        <div class="campo"><span class="lbl">&nbsp;</span><label class="switch"><input type="checkbox" id="p-contacto" checked>Copiar el contacto de los padres y el número de hermanos</label></div>
      </div>
      <ul class="lista-sug small">
        <li>Las notas y lo marcado en las fichas <b>no se copian</b>: el aula nueva empieza en blanco para las fichas de ${esc(anio)}.</li>
        <li>Las fichas de ${esc(ori.anio)} se quedan en «Mis aulas». El <b>Resumen del aula</b> de la nueva aula te mostrará sus alertas para tu primera semana de clases.</li>
      </ul>
    </div>
    <div class="modal-pie"><button class="btn" data-cerrar>Cancelar</button><button class="btn pri" data-ok>${I.siguiente}Crear el aula ${esc(anio)}</button></div>`, { clase: 'medio' });
  $('#p-sec', m.el).oninput = (e) => { $('#p-dest span', m.el).textContent = destino(e.target.value.trim()); };
  $('[data-ok]', m.el).onclick = async () => {
    const nueva = crearAulaSiguiente(ori, { seccion: $('#p-sec', m.el).value.trim(), contacto: $('#p-contacto', m.el).checked });
    await api.aulas.guardar(nueva);
    m.cerrar();
    S.aula = nueva;
    S.sel.clear();
    S.actual = nueva.estudiantes[0]?.id || null;
    irPaso('resumen');
    toast(`Listo: se creó el aula ${anio} con ${nueva.estudiantes.length} estudiantes. Aquí tienes el resumen de sus fichas de ${ori.anio}.`, { duracion: 8000 });
  };
}

// Aula del año anterior (de donde vienen los estudiantes)
let cacheOrigen = null;
async function aulaOrigen() {
  const id = S.aula?.origen?.id;
  if (!id) return null;
  if (cacheOrigen?.id === id) return cacheOrigen;
  try { cacheOrigen = migrar(await api.aulas.abrir(id)); } catch { cacheOrigen = null; }
  return cacheOrigen;
}

// La ficha que sirve de base: la de este año si ya se llenó; si no, la del año anterior
async function fuenteFicha(est) {
  if (Object.keys(est.logros || {}).length || (est.rasgos || []).length) return INF.baseDesde(est, S.aula);
  const ori = await aulaOrigen();
  const e2 = ori?.estudiantes.find((x) => x.id === est.id);
  return e2 ? INF.baseDesde(e2, ori) : null;
}

// =====================================================================
// Informe pedagógico (Anexo N.° 1)
// =====================================================================
const conInforme = () => S.aula.estudiantes.filter((e) => e.informe);
const estInforme = () => S.aula.estudiantes.find((e) => e.id === S.infActual && e.informe);

function vistaInforme(cont) {
  const lista = conInforme();
  if (!estInforme()) S.infActual = lista[0]?.id || null;
  cont.innerHTML = `<div class="pagina ancha">
    <div class="cab"><div><h1>Informe pedagógico <span class="muted" style="font-weight:500">· Anexo N.° 1</span></h1>
      <p>Para estudiantes en condición de discapacidad o con señales de alerta en el aprendizaje y desarrollo. La R.M. N.° 751-2026-MINEDU (num. 5.2) pide que el docente lo elabore para formular su Plan Educativo Personalizado.</p></div></div>
    <div class="inf-marco">
      <aside class="tarjeta inf-lista">
        <div class="inf-lista-cab">Estudiantes con informe</div>
        <div id="inf-lista">${listaInformesHTML()}</div>
        <button class="btn sec" data-inf-agregar>${I.mas}Agregar estudiante</button>
        ${lista.length > 1 ? `<div class="inf-todos"><span class="muted small">Todos los informes (${lista.length})</span>
          <div><button class="btn chico" data-inf-exp="docx-todos"><span class="ext doc">W</span>Word</button><button class="btn chico" data-inf-exp="pdf-todos"><span class="ext pdf">PDF</span>PDF</button></div></div>` : ''}
      </aside>
      <section class="inf-form" id="inf-form"></section>
    </div>
  </div>`;
  pintarFormInforme();
  conectarFormInforme(cont);
}

function listaInformesHTML() {
  const lista = conInforme();
  if (!lista.length) return '<p class="muted small" style="margin:6px 4px 10px">Aún no hay informes. Agrega solo a los estudiantes que lo necesitan.</p>';
  return lista.map((e) => {
    const f = INF.faltaInforme(e.informe);
    return `<button data-inf-est="${e.id}" class="${e.id === S.infActual ? 'on' : ''}" title="${f.length ? 'Falta: ' + esc(f.join(', ')) : 'Informe completo'}">
      <span class="nm">${esc(G.nombreLista(e))}</span><span class="estado ${f.length ? 'falta' : ''}"></span></button>`;
  }).join('');
}

function chipsHTML(ruta, ops, elegidos) {
  return `<div class="chips-sel">${ops.map((o) => `<button class="chip-sel ${elegidos.includes(o.id) ? 'on' : ''}" data-inf-chip="${ruta}:${o.id}">${elegidos.includes(o.id) ? I.check : ''}${esc(o.l)}</button>`).join('')}</div>`;
}
function segHTML(campo, ops, valor, clase = '') {
  return `<div class="seg ${clase}" data-inf-seg="${campo}">${ops.map((o) => `<button class="${valor === o.v ? 'on' : ''}" data-v="${o.v}">${esc(o.l)}</button>`).join('')}</div>`;
}
function textoAutoHTML(est, campo, filas = 3, { otra = false, ayuda = '', nota = true } = {}) {
  const inf = est.informe;
  const manual = typeof inf.manual[campo] === 'string';
  const v = INF.textoInforme(est, inf, campo);
  return `<div class="txt-auto ${manual ? 'manual' : ''}">
    <textarea class="input" rows="${filas}" data-inf-txt="${campo}" placeholder="${esc(ayuda || 'Escribe aquí…')}">${esc(v)}</textarea>
    <div class="txt-auto-acc">${manual
    ? `<span class="muted small">Escrito a mano.</span><button class="btn chico fantasma" data-inf-auto="${campo}">${I.deshacer}Volver al texto automático</button>`
    : `<span class="muted small">${v && nota ? 'Texto automático: cámbialo si quieres.' : ''}</span>${otra && v ? `<button class="btn chico fantasma" data-inf-otra="${campo}">${I.otra}Otra redacción</button>` : ''}`}</div>
  </div>`;
}

function pintarFormInforme() {
  const caja = $('#inf-form');
  if (!caja) return;
  const est = estInforme();
  const lista = $('#inf-lista');
  if (lista) lista.innerHTML = listaInformesHTML();
  if (!est) {
    caja.innerHTML = `<div class="tarjeta pad inf-vacio">
      <div class="inf-vacio-ic">${I.doc}</div>
      <h2>Elabora el informe pedagógico en minutos</h2>
      <p class="muted">Marca lo que observas en el aula y el programa redacta las descripciones, las conclusiones y los ajustes razonables. Toma los datos del aula y, si ya llenaste la ficha de trayectoria, también sus fortalezas y las áreas en las que necesita apoyo.</p>
      <p class="muted small">No es para todo el aula: solo para estudiantes con diagnóstico o con señales de alerta en su aprendizaje y desarrollo.</p>
      <button class="btn pri grande" data-inf-agregar>${I.mas}Agregar estudiante</button>
    </div>`;
    return;
  }
  const inf = est.informe;
  const a = S.aula;
  const falta = INF.faltaInforme(inf);
  const obsFilas = INF.DIMENSIONES.map((d) => d.items.map((it, i) => `<tr>
      ${i === 0 ? `<td class="dim" rowspan="${d.items.length}">${esc(d.nombre)}</td>` : ''}
      <td class="ind">${esc(it.t)}</td>
      <td class="resp"><div class="seg chico" data-inf-obs="${it.id}">${INF.RESPUESTAS.map((r) => `<button class="${inf.obs[it.id] === r.v ? 'on r-' + r.v : ''}" data-v="${r.v}">${r.l}</button>`).join('')}</div></td>
      <td class="desc">${inf.obs[it.id] ? textoAutoHTML(est, 'obs_' + it.id, 2, { otra: true, nota: false }) : '<span class="muted small">Marca una opción y se escribe la descripción.</span>'}</td>
    </tr>`).join('')).join('');
  const competencias = (inf.competencias || []).map((c, i) => `<tr data-comp="${i}">
      <td><select class="input" data-comp-area>${[['', '— Área —'], ...C.AREAS_NIVEL[a.nivel].map(([id]) => [id, C.AREAS[id].nombre])].map(([id, n]) => `<option value="${id}" ${c.area === id ? 'selected' : ''}>${esc(n)}</option>`).join('')}${c.area && !C.AREAS_NIVEL[a.nivel].some(([id]) => id === c.area) ? `<option value="${esc(c.area)}" selected>${esc(C.AREAS[c.area]?.nombre || c.area)}</option>` : ''}</select></td>
      <td><textarea class="input" rows="3" data-comp-campo="logra" placeholder="¿Qué logra hacer?">${esc(c.logra)}</textarea></td>
      <td><textarea class="input" rows="3" data-comp-campo="desafio" placeholder="¿En qué requiere apoyo?">${esc(c.desafio)}</textarea></td>
      <td><button class="btn fantasma icono chico" data-comp-quitar title="Quitar fila">${I.x}</button></td>
    </tr>`).join('');
  caja.innerHTML = `
    <div class="tarjeta inf-barra">
      <div class="inf-nombre"><b>${esc(G.nombreLista(est))}</b><span class="small ${falta.length ? 'falta-txt' : 'ok-txt'}">${falta.length ? 'Falta: ' + esc(falta.join(', ')) : 'Informe completo ✓'}</span></div>
      <span style="flex:1"></span>
      <button class="btn chico" data-inf-ver>${I.ojo}Vista previa</button>
      <button class="btn chico" data-inf-exp="docx-uno"><span class="ext doc">W</span>Word</button>
      <button class="btn chico" data-inf-exp="pdf-uno"><span class="ext pdf">PDF</span>PDF</button>
      <button class="btn chico fantasma" data-inf-quitar title="Quitar el informe de este estudiante">${I.basura}</button>
    </div>

    <div class="tarjeta pad inf-sec">
      <h2>I. Datos informativos del estudiante</h2>
      <div class="fila3">
        <div class="campo"><span class="lbl">Edad</span>
          <div class="edad-par"><input class="input num" data-inf-f="edadAnios" value="${esc(inf.edadAnios)}" inputmode="numeric" maxlength="2" placeholder="—"> años
          <input class="input num" data-inf-f="edadMeses" value="${esc(inf.edadMeses)}" inputmode="numeric" maxlength="2" placeholder="—"> meses</div></div>
        <div class="campo"><span class="lbl">Motivo del informe</span>
          ${segHTML('motivo', [{ v: 'seguimiento', l: 'Seguimiento (con diagnóstico previo)' }, { v: 'deteccion', l: 'Detección de señales de alerta (sin diagnóstico)' }], inf.motivo, 'vert')}</div>
        <div class="campo"><span class="lbl">¿Cuenta con diagnóstico o certificado?</span>
          ${segHTML('diagnostico', [{ v: 'si', l: 'Sí' }, { v: 'no', l: 'No' }, { v: 'proceso', l: 'En proceso' }], inf.diagnostico)}
          ${inf.diagnostico === 'si' ? `<input class="input" style="margin-top:6px" data-inf-f="diagnosticoDetalle" value="${esc(inf.diagnosticoDetalle)}" maxlength="120" placeholder="Especificar (tal como figura en el certificado)">` : ''}</div>
      </div>
      <div class="ayuda">El nivel, el grado, la sección y el docente se toman de «Tu aula».${a.docente ? '' : ' <b>Escribe tu nombre en «Tu aula»</b> para que salga como docente responsable.'}</div>
    </div>

    <div class="tarjeta pad inf-sec">
      <h2>II. Recojo y análisis de la información</h2>
      <h3>2.1 Fortalezas, intereses y estilo de aprendizaje</h3>
      <div class="campo"><span class="lbl">Aprende mejor de forma</span>${chipsHTML('estilo', INF.ESTILOS, inf.estilo)}</div>
      ${textoAutoHTML(est, 'fortalezas', 3)}
      ${inf.base ? `<div class="ayuda">Las fortalezas vienen de la ficha de trayectoria ${esc(inf.base.anio || '')}.</div>` : ''}

      <h3>Observación por dimensiones <span class="muted small" style="font-weight:500">· Marca lo que observas de manera persistente en el aula</span></h3>
      <div class="obs-acc"><span class="muted small">Rápido:</span>
        <button class="btn chico" data-inf-todos="S">Sí a todos</button><button class="btn chico" data-inf-todos="AV">A veces a todos</button>
        <span class="muted small">y luego cambia solo los que son distintos.</span></div>
      <div class="marco-tabla"><table class="obs-tabla">
        <thead><tr><th style="width:130px">Dimensión</th><th>Indicador observable en el aula</th><th style="width:196px">Lo observado</th><th style="width:36%">Descripción concreta (¿qué hace y cómo lo hace?)</th></tr></thead>
        <tbody>${obsFilas}</tbody></table></div>

      <h3>2.2 Barreras educativas del entorno <span class="muted small" style="font-weight:500">· Marca las que limitan su aprendizaje y participación</span></h3>
      ${INF.TIPOS_BARRERA.map((t) => `<div class="bar-fila">
        <div class="bar-tit"><b>${esc(t.nombre)}</b></div>
        ${chipsHTML('bar.' + t.id, t.ops, inf.barreras[t.id])}
        ${inf.barreras[t.id].length ? textoAutoHTML(est, 'bar_' + t.id, 2) : ''}
      </div>`).join('')}

      <h3>Contexto familiar</h3>
      <div class="fila2">
        <div class="campo"><span class="lbl">Expectativas de la familia</span>${segHTML('expectativas', INF.EXPECTATIVAS, inf.expectativas)}</div>
        <div class="campo"><span class="lbl">Participa en la I.E.</span>${segHTML('participacion', INF.PARTICIPACION, inf.participacion)}</div>
      </div>
      <div class="campo"><span class="lbl">Redes de apoyo</span>${chipsHTML('redes', INF.REDES, inf.redes)}</div>
      ${textoAutoHTML(est, 'familia', 2, { ayuda: 'Marca arriba las opciones o escribe aquí.' })}

      <h3>2.3 Nivel de desarrollo de las competencias</h3>
      <p class="muted small" style="margin:0 0 8px">Las competencias en las que presenta mayores desafíos.${inf.base ? ' Se sugieren las áreas con C y B de su ficha de trayectoria.' : ''}</p>
      ${competencias ? `<div class="marco-tabla"><table class="comp-tabla"><thead><tr><th style="width:190px">Área</th><th>Nivel de avance actual (¿Qué logra hacer?)</th><th>Desafíos identificados (¿En qué requiere apoyo?)</th><th style="width:40px"></th></tr></thead><tbody>${competencias}</tbody></table></div>` : ''}
      <div class="fila-btns" style="margin-top:8px"><button class="btn chico" data-comp-agregar>${I.mas}Agregar fila</button><button class="btn chico" data-comp-sugerir>${I.otra}Sugerir desde la ficha de trayectoria</button></div>
    </div>

    <div class="tarjeta pad inf-sec">
      <h2>III. Conclusiones pedagógicas</h2>
      ${textoAutoHTML(est, 'conclusiones', 4)}
    </div>

    <div class="tarjeta pad inf-sec">
      <h2>IV. Recomendaciones y acciones inmediatas</h2>
      <h3>4.1 Ajustes razonables inmediatos en el aula</h3>
      <div class="obs-acc"><button class="btn chico" data-inf-sugerir-aj>${I.rayo}Sugerir según lo observado</button><span class="muted small">Agrega los ajustes que corresponden a los indicadores marcados con «A veces» o «No».</span></div>
      ${INF.AJUSTES.map((g) => `<div class="bar-fila">
        <div class="bar-tit"><b>${esc(g.nombre)}</b></div>
        ${chipsHTML('aj.' + g.id, g.ops, inf.ajustes[g.id])}
        ${inf.ajustes[g.id].length || typeof inf.manual['aj_' + g.id] === 'string' ? textoAutoHTML(est, 'aj_' + g.id, 2) : ''}
      </div>`).join('')}

      <h3>4.2 Derivación y articulación institucional</h3>
      <div class="fila2">
        <div class="campo"><span class="lbl">Elaboración de Plan Educativo Personalizado (PEP)</span>
          ${segHTML('pep', [{ v: 'si', l: 'Sí requiere' }, { v: 'dua', l: 'Requiere seguimiento con ajustes DUA' }], inf.pep)}</div>
        <div class="campo"><label>Fecha programada de inicio del PEP</label><input type="date" class="input" data-inf-f="fechaPep" value="${esc(inf.fechaPep)}" style="max-width:200px"></div>
      </div>
      <div class="campo"><span class="lbl">Orientación a la familia / Derivación externa (de ser necesario)</span>${chipsHTML('derivacion', INF.DERIVACION, inf.derivacion)}</div>
      <div class="campo"><span class="lbl">Compromisos asumidos con la familia</span>${chipsHTML('compromisos', INF.COMPROMISOS, inf.compromisos)}</div>
      ${inf.compromisos.length || typeof inf.manual.compromisos === 'string' ? textoAutoHTML(est, 'compromisos', 2) : ''}
      <div class="campo" style="margin-top:10px"><label>Fecha de elaboración</label><input type="date" class="input" data-inf-f="fecha" value="${esc(inf.fecha)}" style="max-width:200px"></div>
    </div>
    <div class="pie-paso"><span></span><div class="fila-btns">
      <button class="btn" data-inf-ver>${I.ojo}Vista previa</button>
      <button class="btn" data-inf-exp="docx-uno"><span class="ext doc">W</span>Descargar Word</button>
      <button class="btn pri" data-inf-exp="pdf-uno"><span class="ext pdf">PDF</span>Descargar PDF</button></div></div>`;
  requestAnimationFrame(() => ajustarAlturas(caja));
}

// Los cuadros de texto crecen con su contenido (sin barras de desplazamiento)
function ajustarAltura(ta) {
  ta.style.height = 'auto';
  ta.style.height = `${ta.scrollHeight + 2}px`;
}
function ajustarAlturas(caja) {
  $$('textarea', caja).forEach(ajustarAltura);
}

function repintarInforme() {
  const c = $('#contenido');
  const st = c.scrollTop;
  pintarFormInforme();
  c.scrollTop = st;
  const n = conInforme().length;
  const cuenta = $('.pasos [data-paso="informe"]');
  if (cuenta) cuenta.innerHTML = `${I.doc}Informe pedagógico${n ? `<span class="cuenta">${n}</span>` : ''}`;
}

async function agregarInforme(est) {
  const base = await fuenteFicha(est);
  est.informe = INF.nuevoInforme(est, base);
  S.infActual = est.id;
  guardar();
}

function elegirEstudianteInforme() {
  const libres = S.aula.estudiantes.filter((e) => !e.informe);
  if (!libres.length) return toast('Todos los estudiantes de esta aula ya tienen informe.');
  const m = modal(`
    <div class="modal-cab"><h2>¿Para qué estudiante es el informe?</h2><button class="btn fantasma icono" data-cerrar>${I.x}</button></div>
    <div class="modal-cuerpo">
      <input class="input" id="inf-buscar" placeholder="Buscar estudiante…" style="margin-bottom:10px">
      <div class="lista-elegir" id="inf-elegir">${libres.map((e) => `<button data-elegir="${e.id}"><span>${esc(G.nombreLista(e))}</span>${RES.alertasDe(e, S.aula).length ? `<span class="muted small">${esc(RES.alertasDe(e, S.aula).slice(0, 2).map((x) => x.txt).join(' · '))}</span>` : ''}</button>`).join('')}</div>
    </div>
    <div class="modal-pie"><span class="izq small muted">Solo para estudiantes con diagnóstico o señales de alerta.</span><button class="btn" data-cerrar>Cancelar</button></div>`, { clase: 'medio' });
  const b = $('#inf-buscar', m.el);
  setTimeout(() => b.focus(), 30);
  b.oninput = () => {
    const q = b.value.trim().toLowerCase();
    $$('[data-elegir]', m.el).forEach((x) => { x.style.display = x.textContent.toLowerCase().includes(q) ? '' : 'none'; });
  };
  m.el.addEventListener('click', async (e) => {
    const x = e.target.closest('[data-elegir]');
    if (!x) return;
    const est = S.aula.estudiantes.find((y) => y.id === x.dataset.elegir);
    m.cerrar();
    await agregarInforme(est);
    vistaInforme($('#contenido'));
    toast('Informe creado. Marca lo observado y el programa redacta el resto.');
  });
}

function conectarFormInforme(cont) {
  const inf = () => estInforme()?.informe;
  cont.oninput = (e) => {
    if (e.target.matches('textarea')) ajustarAltura(e.target);
    const f = e.target.dataset.infF;
    const i = inf();
    if (f && i) {
      let v = e.target.value;
      if (f === 'edadAnios' || f === 'edadMeses') { v = v.replace(/\D/g, '').slice(0, 2); e.target.value = v; }
      i[f] = v;
      return guardar();
    }
    const t = e.target.dataset.infTxt;
    if (t && i) {
      i.manual[t] = e.target.value;
      const caja = e.target.closest('.txt-auto');
      if (caja && !caja.classList.contains('manual')) {
        caja.classList.add('manual');
        $('.txt-auto-acc', caja).innerHTML = `<span class="muted small">Escrito a mano.</span><button class="btn chico fantasma" data-inf-auto="${t}">${I.deshacer}Volver al texto automático</button>`;
      }
      return guardar();
    }
    const cc = e.target.dataset.compCampo;
    if (cc && i) {
      i.competencias[Number(e.target.closest('[data-comp]').dataset.comp)][cc] = e.target.value;
      return guardar();
    }
  };
  cont.onchange = (e) => {
    const i = inf();
    if (!i) return;
    if (e.target.matches('[data-comp-area]')) {
      i.competencias[Number(e.target.closest('[data-comp]').dataset.comp)].area = e.target.value;
      guardar();
    }
    if (e.target.type === 'date' && e.target.dataset.infF) { i[e.target.dataset.infF] = e.target.value; guardar(); }
  };
  cont.onclick = async (e) => {
    if (e.target.closest('[data-inf-agregar]')) return elegirEstudianteInforme();
    const ex = e.target.closest('[data-inf-exp]');
    if (ex) return exportarInformes(ex.dataset.infExp);
    const le = e.target.closest('[data-inf-est]');
    if (le) { S.infActual = le.dataset.infEst; $('#contenido').scrollTop = 0; return pintarFormInforme(); }
    const est = estInforme();
    const i = est?.informe;
    if (!i) return;
    if (e.target.closest('[data-inf-ver]')) return verInforme();
    if (e.target.closest('[data-inf-quitar]')) {
      if (await confirmar('¿Quitar el informe pedagógico?', `Se borrará lo que llenaste en el informe de ${G.nombreLista(est)}. Su ficha de trayectoria no cambia.`, 'Quitar informe', true)) {
        delete est.informe;
        S.infActual = null;
        guardar();
        vistaInforme($('#contenido'));
      }
      return;
    }
    const sg = e.target.closest('[data-inf-seg] button');
    if (sg) {
      const campo = sg.parentElement.dataset.infSeg;
      i[campo] = i[campo] === sg.dataset.v ? '' : sg.dataset.v;
      guardar(); return repintarInforme();
    }
    const ob = e.target.closest('[data-inf-obs] button');
    if (ob) {
      const id = ob.parentElement.dataset.infObs;
      if (i.obs[id] === ob.dataset.v) delete i.obs[id]; else i.obs[id] = ob.dataset.v;
      delete i.manual['obs_' + id];
      guardar(); return repintarInforme();
    }
    const ch = e.target.closest('[data-inf-chip]');
    if (ch) {
      const [ruta, id] = ch.dataset.infChip.split(':');
      const [g, sub] = ruta.split('.');
      const obj = g === 'bar' ? i.barreras : g === 'aj' ? i.ajustes : i;
      const k = sub || g;
      let l = obj[k] || [];
      if (l.includes(id)) l = l.filter((x) => x !== id);
      else if (k === 'derivacion') l = id === 'no' ? ['no'] : l.filter((x) => x !== 'no').concat(id);
      else l = l.concat(id);
      obj[k] = l;
      guardar(); return repintarInforme();
    }
    const au = e.target.closest('[data-inf-auto]');
    if (au) { delete i.manual[au.dataset.infAuto]; guardar(); return repintarInforme(); }
    const ot = e.target.closest('[data-inf-otra]');
    if (ot) {
      const c = ot.dataset.infOtra;
      i.var[c] = (i.var[c] || 0) + 1;
      delete i.manual[c];
      guardar(); return repintarInforme();
    }
    const td = e.target.closest('[data-inf-todos]');
    if (td) {
      INF.INDICADORES.forEach((x) => { i.obs[x.id] = td.dataset.infTodos; delete i.manual['obs_' + x.id]; });
      guardar(); return repintarInforme();
    }
    if (e.target.closest('[data-inf-sugerir-aj]')) {
      const n = INF.sugerirAjustes(i);
      guardar(); repintarInforme();
      return toast(n ? `Se agregaron ${n} ajuste${n === 1 ? '' : 's'} según lo observado.` : 'Marca primero la observación por dimensiones: se sugieren ajustes para lo marcado con «A veces» o «No».');
    }
    if (e.target.closest('[data-comp-agregar]')) {
      i.competencias.push({ area: '', logra: '', desafio: '' });
      guardar(); return repintarInforme();
    }
    const cq = e.target.closest('[data-comp-quitar]');
    if (cq) {
      i.competencias.splice(Number(cq.closest('[data-comp]').dataset.comp), 1);
      guardar(); return repintarInforme();
    }
    if (e.target.closest('[data-comp-sugerir]')) {
      const base = await fuenteFicha(est);
      if (!base || !Object.keys(base.logros).length) return toast('No hay notas en la ficha de trayectoria de este estudiante para sugerir las competencias.');
      if (i.competencias.some((c) => c.logra || c.desafio) && !(await confirmar('¿Reemplazar las filas?', 'Se cambiarán las filas de competencias por las sugeridas desde su ficha de trayectoria (áreas con C y B).', 'Reemplazar'))) return;
      i.base = base;
      i.competencias = INF.sugerirCompetencias(est, base);
      guardar(); repintarInforme();
      return toast(i.competencias.length ? `Se sugirieron ${i.competencias.length} competencia${i.competencias.length === 1 ? '' : 's'}.` : 'Su ficha no tiene áreas con C ni B.');
    }
  };
}

function verInforme() {
  const est = estInforme();
  if (!est) return;
  const m = modal(`
    <div class="modal-cab"><h2>Vista previa · ${esc(G.nombreLista(est))}</h2><button class="btn fantasma icono" data-cerrar>${I.x}</button></div>
    <div class="modal-cuerpo vista-doc"><div class="papel-doc"><style>${MODELO_CSS}</style>${modeloHTML(INF.modeloInforme(est, S.aula))}</div></div>
    <div class="modal-pie"><span class="izq small muted">Así saldrá en PDF y en Word. Para cambiar algo, cierra la vista previa y edita el formulario.</span>
      <button class="btn" data-exp-v="docx-uno"><span class="ext doc">W</span>Word</button><button class="btn" data-exp-v="pdf-uno"><span class="ext pdf">PDF</span>PDF</button><button class="btn pri" data-cerrar>Cerrar</button></div>`, { clase: 'ancho doc-modal' });
  m.el.addEventListener('click', (e) => {
    const x = e.target.closest('[data-exp-v]');
    if (x) { m.cerrar(); exportarInformes(x.dataset.expV); }
  });
}

function aviso(r, txt) {
  if (!r || r.cancelado) return;
  toast(txt, { acciones: [['Abrir', () => api.shell.abrir(r.ruta)], ['Ver en carpeta', () => api.shell.mostrar(r.ruta)]], duracion: 9000 });
}

async function exportarInformes(modo) {
  await guardarYa();
  const todos = modo.endsWith('-todos');
  const lista = todos ? conInforme() : [estInforme()].filter(Boolean);
  if (!lista.length) return;
  const modelos = lista.map((e) => INF.modeloInforme(e, S.aula));
  const nombre = todos ? `Informes pedagógicos ${S.aula.anio} - ${tituloArchivo(S.aula)}` : `Informe pedagógico - ${G.nombreLista(lista[0]).replace(/,/g, '')}`;
  const espera = modalEspera('Preparando el informe…');
  let r;
  try {
    r = modo.startsWith('pdf')
      ? await api.exportar.pdf({ html: documentoModelo(modelos, 'Informe pedagógico'), nombre })
      : await api.exportar.modeloDocx({ modelos, nombre, titulo: 'Informe pedagógico' });
  } catch (e) {
    espera.cerrar();
    return toast('No se pudo guardar: ' + (e.message || e), { error: true });
  }
  espera.cerrar();
  aviso(r, todos ? `Se guardaron los ${lista.length} informes.` : 'Informe guardado.');
}

function tituloArchivo(a) {
  const n = C.NIVELES[a.nivel];
  return `${n.nombre} ${a.nivel === 'inicial' ? `${a.grado} años` : `${a.grado} grado`}${a.seccion ? ' ' + a.seccion : ''}`;
}

// =====================================================================
// Resumen del aula
// =====================================================================
async function vistaResumen(cont) {
  const a = S.aula;
  let fuente = RES.tieneFichas(a) ? a : null;
  let desdeOrigen = false;
  if (!fuente && a.origen?.id) {
    const ori = await aulaOrigen();
    if (ori && RES.tieneFichas(ori)) { fuente = ori; desdeOrigen = true; }
  }
  if (S.paso !== 'resumen' || S.aula !== a) return; // el docente ya cambió de vista
  if (!fuente) {
    cont.innerHTML = `<div class="pagina"><div class="tarjeta pad inf-vacio">
      <div class="inf-vacio-ic">${I.grafico}</div>
      <h2>Aún no hay fichas para resumir</h2>
      <p class="muted">El resumen junta en una sola hoja las alertas de las fichas de trayectoria: estudiantes en inicio, lectura, conducta, asistencia, familia y barreras. Sirve para la primera semana de clases y para planificar.</p>
      <div class="fila-btns" style="justify-content:center">
        ${a.estudiantes.length ? `<button class="btn pri" data-res-llenar>${I.rayo}Llenar las fichas de esta aula</button>` : ''}
        <button class="btn" data-recibidas>${I.abrir}Abrir fichas recibidas</button></div>
      <p class="muted small" style="margin-top:12px">Si tus estudiantes vienen de otra aula de este programa, usa «Pasar a ${Number(a.anio) || 'siguiente año'}» desde «Mis aulas» en el aula del año anterior.</p>
    </div></div>`;
    cont.onclick = (e) => {
      if (e.target.closest('[data-res-llenar]')) irPaso(3);
      if (e.target.closest('[data-recibidas]')) abrirRecibidas();
    };
    return;
  }
  const r = RES.calcularResumen(fuente);
  const irreg = new Set([...r.asistencia, ...r.tardanzas]).size;
  const cifra = (n, t, alerta) => `<div class="cifra ${alerta && n ? 'alerta' : ''}"><b>${n}</b><span>${t}</span></div>`;
  cont.innerHTML = `<div class="pagina">
    <div class="cab"><div><h1>Resumen del aula</h1>
      <p>${desdeOrigen
    ? `Alertas de las fichas de trayectoria ${esc(fuente.anio)} (${esc(tituloAula(fuente))}) para tu primera semana de clases.`
    : 'Las alertas de las fichas de este año en una sola hoja. Entrégala junto con las fichas o úsala para planificar.'}</p></div>
      <div class="fila-btns"><button class="btn" data-res-exp="docx"><span class="ext doc">W</span>Word</button><button class="btn pri" data-res-exp="pdf"><span class="ext pdf">PDF</span>Descargar PDF</button></div></div>
    <div class="res-cifras">
      ${cifra(r.total, 'estudiantes')}
      ${cifra(r.prioridad.length, 'con alguna alerta', true)}
      ${cifra(r.algunaC.length, 'con un área en inicio (C)', true)}
      ${cifra(r.lecturaBaja.length, a.nivel === 'inicial' ? 'con comprensión en proceso o inicio' : 'en lectura literal o menos', true)}
      ${cifra(r.conductaBaja.length, 'con conducta menor a 11', true)}
      ${cifra(irreg, 'con asistencia o puntualidad irregular', true)}
      ${cifra(r.conBarreras.length, 'con barreras educativas', true)}
    </div>
    <div class="papel-marco res-papel"><div class="papel-doc"><style>${MODELO_CSS}</style>${modeloHTML(RES.modeloResumen(fuente))}</div></div>
  </div>`;
  cont.onclick = (e) => {
    const x = e.target.closest('[data-res-exp]');
    if (x) exportarResumen(fuente, x.dataset.resExp);
  };
}

async function exportarResumen(fuente, formato) {
  await guardarYa();
  const modelo = RES.modeloResumen(fuente);
  const nombre = `Resumen del aula ${fuente.anio} - ${tituloArchivo(fuente)}`;
  const espera = modalEspera('Preparando el resumen…');
  let r;
  try {
    r = formato === 'pdf'
      ? await api.exportar.pdf({ html: documentoModelo([modelo], 'Resumen del aula'), nombre })
      : await api.exportar.modeloDocx({ modelos: [modelo], nombre, titulo: 'Resumen del aula' });
  } catch (e) {
    espera.cerrar();
    return toast('No se pudo guardar: ' + (e.message || e), { error: true });
  }
  espera.cerrar();
  aviso(r, 'Resumen guardado.');
}

// =====================================================================
// Archivo de traspaso (.mkdocente): para el docente del siguiente año
// =====================================================================
const FORMATO_TRASPASO = 'mk-docente-studio/aula';
// Solo las fichas y los informes: las notas y las incidencias no salen de esta PC
function datosTraspaso(aula) {
  const { incidencias, registro, calendario, ...resto } = aula;
  void incidencias; void registro; void calendario;
  const limpia = { ...resto, estudiantes: aula.estudiantes.map(({ registro: r, ...e }) => { void r; return e; }) };
  return { formato: FORMATO_TRASPASO, version: 1, app: S.info.version || '', exportado: new Date().toISOString(), aula: limpia };
}
async function guardarTraspaso() {
  await guardarYa();
  const a = S.aula;
  const r = await api.aulas.exportarArchivo({ datos: datosTraspaso(a), nombre: `Fichas ${a.anio} - ${tituloArchivo(a)}` });
  if (!r || r.cancelado) return;
  toast('Archivo guardado. Entrégalo al docente que recibirá a tus estudiantes (por USB, WhatsApp o correo).', { acciones: [['Ver en carpeta', () => api.shell.mostrar(r.ruta)]], duracion: 9000 });
}

const texto = (v, max = 300) => (typeof v === 'string' || typeof v === 'number' ? String(v).slice(0, max) : '');
const deLista = (v, ids) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string' && ids.includes(x)) : []);
const deMapa = (v, valido, max = 2000) => {
  const o = {};
  if (v && typeof v === 'object' && !Array.isArray(v)) for (const [k, x] of Object.entries(v).slice(0, 100)) if (valido(k, x)) o[String(k).slice(0, 60)] = typeof x === 'string' ? x.slice(0, max) : x;
  return o;
};
function limpiarEstudiante(e) {
  const T = (k, max) => texto(e[k], max);
  const frec = (k) => (['S', 'O', 'C'].includes(e[k]) ? e[k] : '');
  const est = G.nuevoEstudiante({
    id: /^[a-z0-9]{4,30}$/i.test(String(e.id || '')) ? String(e.id) : undefined,
    apellidos: T('apellidos', 120), nombres: T('nombres', 120), sexo: ['M', 'F'].includes(e.sexo) ? e.sexo : '',
    edad: T('edad', 3), hermanos: T('hermanos', 3), lugar: T('lugar', 3),
    viveCon: { madre: !!e.viveCon?.madre, padre: !!e.viveCon?.padre, otro: !!e.viveCon?.otro },
    participa: frec('participa'), comunicacion: frec('comunicacion'), apoyo: frec('apoyo'),
    situacion: ['AC', 'C', 'N'].includes(e.situacion) ? e.situacion : '',
    obs: deMapa(e.obs, (k, x) => typeof x === 'string'),
    logros: deMapa(e.logros, (k, x) => C.AREAS[k] && C.LOGRO_NUM[x]),
    asistencia: frec('asistencia'), puntualidad: frec('puntualidad'), justifica: frec('justifica'),
    conducta: T('conducta', 3), relacion: ['MB', 'B', 'R', 'D'].includes(e.relacion) ? e.relacion : '',
    rasgos: deLista(e.rasgos, C.RASGOS.map((x) => x.id)), necesidades: deLista(e.necesidades, C.NECESIDADES.map((x) => x.id)),
    barreras: deLista(e.barreras, C.BARRERAS.map((x) => x.id)),
    lectora: C.LECTORA.some((x) => x.v === e.lectora) ? e.lectora : '',
    apoderado: T('apoderado', 120), celular: T('celular', 15), faltas: T('faltas', 3), tardanzas: T('tardanzas', 3),
    manual: deMapa(e.manual, (k, x) => typeof x === 'string'),
    var: deMapa(e.var, (k, x) => Number.isInteger(x) && x >= 0 && x < 1000),
  });
  if (e.informe && typeof e.informe === 'object') est.informe = INF.normalizarInforme(e.informe, est);
  return est;
}
// Convierte el contenido de un archivo de traspaso en un aula nueva (sin guardar)
function importarDatos(d, archivo = '') {
  const a = d && d.formato === FORMATO_TRASPASO && d.aula && typeof d.aula === 'object' ? d.aula : null;
  if (!a || !C.NIVELES[a.nivel] || !Array.isArray(a.estudiantes)) return null;
  const grados = C.NIVELES[a.nivel].grados.map((g) => g.id);
  const areas = deLista(a.areas, C.AREAS_NIVEL[a.nivel].map(([id]) => id));
  const aula = G.nuevaAula({
    nivel: a.nivel,
    grado: grados.includes(String(a.grado)) ? String(a.grado) : grados[0],
    seccion: texto(a.seccion, 20), anio: texto(a.anio, 4).replace(/\D/g, '') || String(new Date().getFullYear() - 1),
    ie: texto(a.ie, 150), docente: texto(a.docente, 120),
    ...(areas.length ? { areas } : {}),
    conductaEscala: a.conductaEscala === 'literal' ? 'literal' : 'numerica',
    formatoNombre: a.formatoNombre === 'apellidos' ? 'apellidos' : 'nombres',
    firma: !!a.firma, encabezado: a.encabezado !== false,
    recibido: { de: texto(a.docente, 120), fecha: new Date().toISOString(), archivo: texto(archivo, 200) },
  });
  aula.estudiantes = a.estudiantes.slice(0, 300).filter((e) => e && typeof e === 'object').map(limpiarEstudiante);
  return aula;
}
async function abrirRecibidas(ruta) {
  const r = await api.aulas.importarArchivo(ruta ? { ruta } : {});
  if (!r || r.cancelado) return;
  if (r.error) return toast(r.error, { error: true });
  const aula = importarDatos(r.datos, r.nombre);
  if (!aula) return toast('Este archivo no tiene fichas de MK Docente Studio.', { error: true });
  await api.aulas.guardar(aula);
  S.aula = aula;
  S.sel.clear();
  S.actual = aula.estudiantes[0]?.id || null;
  irPaso('resumen');
  const sig = siguienteGrado(aula.nivel, aula.grado);
  toast(`Se abrieron las fichas de ${tituloAula(aula)}${aula.recibido.de ? `, de ${aula.recibido.de}` : ''}.${sig ? ` Para trabajar con estos estudiantes en ${Number(aula.anio) + 1}, usa «Pasar a ${Number(aula.anio) + 1}» en «Mis aulas».` : ''}`, { duracion: 10000 });
}

// =====================================================================
// Ajustes y Acerca de
// =====================================================================
function abrirAjustes() {
  const aj = S.ajustes;
  const m = modal(`
    <div class="modal-cab"><h2>Ajustes</h2><button class="btn fantasma icono" data-cerrar>${I.x}</button></div>
    <div class="modal-cuerpo form">
      <div class="campo"><span class="lbl">Tema</span><div class="seg" data-aj="tema">
        ${[['sistema', 'Como Windows'], ['claro', 'Claro'], ['oscuro', 'Oscuro']].map(([v, l]) => `<button class="${aj.tema === v ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div></div>
      <div class="campo"><span class="lbl">Tamaño de las letras</span><div class="seg" data-aj="texto">
        ${[['normal', 'Normal'], ['grande', 'Grande'], ['muy-grande', 'Muy grande']].map(([v, l]) => `<button class="${aj.texto === v ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div></div>
      <div class="campo"><label class="switch"><input type="checkbox" data-aj-up ${aj.autoUpdate !== false ? 'checked' : ''}>Buscar actualizaciones al abrir el programa</label>
        <div class="ayuda">Es lo único para lo que el programa usa internet.</div></div>
      <div class="campo"><span class="lbl">Dónde se guardan tus aulas</span>
        <div style="display:flex;gap:8px;align-items:center"><code class="input" style="flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(S.info.carpetaDatos)}</code>
        <button class="btn" data-abrir-datos>${I.carpeta}Abrir</button></div></div>
    </div>
    <div class="modal-pie"><button class="btn pri" data-cerrar>Listo</button></div>`);
  m.el.onclick = async (e) => {
    const b = e.target.closest('[data-aj] button');
    if (b) {
      S.ajustes = await api.ajustes.guardar({ [b.parentElement.dataset.aj]: b.dataset.v });
      $$('button', b.parentElement).forEach((x) => x.classList.toggle('on', x === b));
      aplicarAjustes();
    }
    if (e.target.closest('[data-abrir-datos]')) api.shell.abrir(S.info.carpetaDatos);
  };
  m.el.onchange = async (e) => {
    if (e.target.matches('[data-aj-up]')) S.ajustes = await api.ajustes.guardar({ autoUpdate: e.target.checked });
  };
}

function abrirAcerca() {
  const m = modal(`
    <div class="modal-cab"><span style="flex:1"></span><button class="btn fantasma icono" data-cerrar>${I.x}</button></div>
    <div class="modal-cuerpo acerca">
      ${LOGO}
      <h2>MK Docente Studio</h2>
      <div class="muted">Versión ${esc(S.info.version || '—')}</div>
      <p style="max-width:440px;margin:12px auto 0">Herramientas para facilitar el trabajo del docente según la R.M. N.° 751-2026-MINEDU: fichas de trayectoria (Anexo N.° 3), informes pedagógicos (Anexo N.° 1), registro de notas e informe de progreso, incidencias y calendario ${CAL.ANIO}.</p>
      <div class="aviso info" style="text-align:left;margin:14px auto 0;max-width:440px">${I.escudo}<div>Los datos de tus estudiantes se guardan solo en esta computadora. El programa únicamente se conecta a internet para buscar actualizaciones.</div></div>
      <div class="aviso error" style="text-align:left;margin:10px auto 0;max-width:440px">${I.alerta}<div><b>Programa gratuito, prohibida su venta.</b> Si alguien te lo vendió, denúncialo por WhatsApp al ${WHATSAPP_VER.replace(/ /g, '\u00a0')}. Página oficial: ${ENLACE_OFICIAL}</div></div>
      ${bloqueSugerencias()}
      <div class="creditos">
        <b>Muchik Media | Apps</b>
        <span class="muted">Trujillo – Perú</span>
        <a data-web="https://www.muchikmedia.com">www.muchikmedia.com</a>
        <a data-web="mailto:muchikmedia@gmail.com">muchikmedia@gmail.com</a>
        <a data-web="https://wa.me/51916283868">WhatsApp 916 283 868</a>
      </div>
      <div style="margin-top:16px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
        <button class="btn sec" data-buscar-up>${I.nube}Buscar actualizaciones</button>
        <button class="btn" data-acc="compartir">${I.compartir}Compartir</button>
        ${S.qr ? '<button class="btn cafe" data-acc="colabora">☕ Colabora</button>' : ''}
      </div>
      <div class="muted small" id="estado-up" style="margin-top:8px"></div>
    </div>`);
  m.el.onclick = async (e) => {
    const w = e.target.closest('[data-web]');
    if (w) return api.shell.web(w.dataset.web);
    if (e.target.closest('[data-buscar-up]')) {
      const st = $('#estado-up');
      st.textContent = 'Buscando…';
      const r = await api.actualizar.buscar();
      if (!r.ok) st.textContent = r.mensaje;
      else if (r.version && r.version !== r.actual) st.textContent = `Hay una nueva versión: ${r.version}. Mira el aviso en la parte superior.`;
      else st.textContent = 'Ya tienes la versión más reciente.';
    }
  };
}

// ---------------------------------------------------------------- actualizaciones
function alEventoUpdate(ev) {
  if (ev.tipo === 'disponible') S.update = { estado: 'disponible', version: ev.version };
  else if (ev.tipo === 'progreso' && S.update) S.update = { ...S.update, estado: 'descargando', porcentaje: ev.porcentaje };
  else if (ev.tipo === 'descargada') S.update = { estado: 'lista', version: ev.version };
  else if (ev.tipo === 'error' && S.update?.estado === 'descargando') { S.update = { ...S.update, estado: 'disponible' }; toast('No se pudo descargar la actualización. Inténtalo más tarde.', { error: true }); }
  pintarBanner();
}
function pintarBanner() {
  const b = $('#banner');
  if (!b) return;
  const u = S.update;
  if (!u) { b.innerHTML = ''; return; }
  if (u.estado === 'disponible') b.innerHTML = `<div class="banner">${I.nube.replace('<svg', '<svg style="width:18px;height:18px;color:var(--primary)"')}<span>Hay una nueva versión de MK Docente Studio: <b>${esc(u.version)}</b>. Tus aulas no se pierden al actualizar.</span><button class="btn pri chico" data-up-desc>Descargar e instalar</button><button class="btn fantasma chico" data-up-luego>Más tarde</button></div>`;
  if (u.estado === 'descargando') b.innerHTML = `<div class="banner"><span>Descargando la versión <b>${esc(u.version)}</b>… ${u.porcentaje || 0}%</span></div>`;
  if (u.estado === 'lista') b.innerHTML = `<div class="banner">${I.check.replace('<svg', '<svg style="width:18px;height:18px;color:var(--accent)"')}<span>La versión <b>${esc(u.version)}</b> está lista. Se instalará al cerrar el programa, o ahora mismo:</span><button class="btn pri chico" data-up-inst>Reiniciar y actualizar</button></div>`;
  b.onclick = async (e) => {
    if (e.target.closest('[data-up-desc]')) { S.update.estado = 'descargando'; pintarBanner(); await api.actualizar.descargar(); }
    if (e.target.closest('[data-up-luego]')) { S.update = null; pintarBanner(); }
    if (e.target.closest('[data-up-inst]')) { await guardarYa(); api.actualizar.instalar(); }
  };
}

// =====================================================================
// Modales y avisos
// =====================================================================
function modal(html, { clase = '', fijo = false } = {}) {
  const capa = $('#capa-modal');
  const fondo = document.createElement('div');
  fondo.className = 'fondo';
  if (fijo) fondo.dataset.fijo = '1';
  fondo.innerHTML = `<div class="modal ${clase}" role="dialog" aria-modal="true">${html}</div>`;
  capa.appendChild(fondo);
  const el = fondo.firstElementChild;
  const cerrar = () => { fondo.remove(); };
  fondo._cerrar = cerrar;
  fondo.addEventListener('mousedown', (e) => { if (e.target === fondo && !fijo) cerrar(); });
  fondo.addEventListener('click', (e) => { if (e.target.closest('[data-cerrar]')) cerrar(); });
  return { el, cerrar };
}

function confirmar(titulo, texto, si = 'Aceptar', peligro = false) {
  return new Promise((res) => {
    const m = modal(`
      <div class="modal-cab"><h2>${esc(titulo)}</h2></div>
      <div class="modal-cuerpo"><p style="margin:0" class="muted">${esc(texto)}</p></div>
      <div class="modal-pie"><button class="btn" data-no>Cancelar</button><button class="btn ${peligro ? 'peligro' : 'pri'}" data-si>${esc(si)}</button></div>`);
    const fin = (v) => { m.cerrar(); res(v); };
    m.el.onclick = (e) => {
      if (e.target.closest('[data-si]')) fin(true);
      if (e.target.closest('[data-no]')) fin(false);
    };
    m.el.parentElement._cerrar = () => fin(false);
    setTimeout(() => $('[data-si]', m.el)?.focus(), 20);
  });
}

function modalEspera(texto, conBarra = false) {
  const m = modal(`<div class="modal-cuerpo" style="padding:26px 24px;text-align:center"><b>${esc(texto)}</b>
    ${conBarra ? '<div class="barra-progreso" id="prog-exp"><div></div></div><div class="muted small" id="prog-exp-txt" style="margin-top:6px"></div>' : '<p class="muted small" style="margin:8px 0 0">Un momento, por favor.</p>'}</div>`, { fijo: true });
  return m;
}

function toast(texto, { error = false, acciones = [], duracion = 4500 } = {}) {
  const t = document.createElement('div');
  t.className = 'toast' + (error ? ' error' : '');
  t.innerHTML = `<span style="flex:1">${esc(texto)}</span>`;
  for (const [l, fn] of acciones) {
    const b = document.createElement('button');
    b.className = 'btn chico';
    b.textContent = l;
    b.onclick = () => { fn(); t.remove(); };
    t.appendChild(b);
  }
  $('#toasts').appendChild(t);
  setTimeout(() => t.remove(), duracion);
}

// =====================================================================
// Aviso contra la venta del programa (aparece cada vez que se abre)
// =====================================================================
function avisoGratuito() {
  const m = modal(`
    <div class="modal-cuerpo aviso-gratis">
      <div class="ag-cab">
        <div class="ag-icono">${I.escudo}</div>
        <div><div class="ag-pre">Aviso importante</div><h2>MK Docente Studio es <span>GRATUITO</span></h2></div>
      </div>
      <p class="ag-lead">Este programa es gratuito para todos los docentes. <b>Nadie está autorizado a venderlo</b> ni a cobrar por instalarlo, activarlo o actualizarlo.</p>
      <div class="ag-alerta">${I.alerta}<div><b>Si te lo vendieron, te engañaron.</b> Hay personas que lo ofrecen como si fuera suyo. No te dejes sorprender por estafadores.</div></div>
      <p class="ag-oficial">Descárgalo y compártelo solo desde la página oficial:<br><b>${ENLACE_OFICIAL}</b></p>
      <div class="ag-denuncia"><b>¿Viste a alguien vendiéndolo?</b> Denúncialo en tus redes sociales y envíanos por WhatsApp (${WHATSAPP_VER.replace(/ /g, '\u00a0')}) la captura del anuncio y el número o la página del vendedor. Los vendedores serán denunciados ante Indecopi y reportados en las redes donde lo ofrezcan.</div>
    </div>
    <div class="modal-pie">
      <button class="btn ag-wa" data-ag="reportar">${I.whatsapp}Reportar una venta</button>
      <button class="btn" data-ag="copiar">${I.copiar}Copiar enlace oficial</button>
      <button class="btn pri" data-cerrar>Entendido</button>
    </div>`, { clase: 'medio aviso-gratis-caja', fijo: true });
  m.el.addEventListener('click', async (e) => {
    const a = e.target.closest('[data-ag]')?.dataset.ag;
    if (a === 'reportar') {
      const texto = 'Hola Muchik Media, quiero reportar a alguien que está vendiendo MK Docente Studio. Les envío la captura y los datos del vendedor: ';
      api.shell.web(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`);
    }
    if (a === 'copiar') {
      await api.portapapeles('https://' + ENLACE_OFICIAL);
      toast('Enlace oficial copiado. Pégalo donde quieras con Ctrl + V.');
    }
  });
  setTimeout(() => $('[data-cerrar]', m.el)?.focus(), 30);
}

// =====================================================================
// Compartir con colegas
// =====================================================================
function abrirCompartir() {
  const m = modal(`
    <div class="modal-cab"><h2>Comparte MK Docente Studio con tus colegas</h2><button class="btn fantasma icono" data-cerrar>${I.x}</button></div>
    <div class="modal-cuerpo">
      <p class="muted" style="margin-top:0">Ayuda a otros docentes a ahorrar tiempo. Puedes cambiar el mensaje antes de enviarlo.</p>
      <textarea class="input" id="msg-compartir" style="min-height:120px">${esc(MENSAJE_COMPARTIR + ' ' + ENLACE_DESCARGA)}</textarea>
      <div class="redes">
        <button class="red wa" data-red="whatsapp">${I.whatsapp}WhatsApp</button>
        <button class="red fb" data-red="facebook">${I.facebook}Facebook</button>
        <button class="red tg" data-red="telegram">${I.telegram}Telegram</button>
        <button class="red mail" data-red="correo">${I.correo}Correo</button>
      </div>
    </div>
    <div class="modal-pie"><span class="izq small">Se abrirá tu navegador o la aplicación elegida.</span>
      <button class="btn pri" data-copiar>${I.copiar}Copiar mensaje y enlace</button></div>`, { clase: 'medio' });
  m.el.onclick = async (e) => {
    const texto = $('#msg-compartir', m.el).value.trim();
    const enc = encodeURIComponent;
    const red = e.target.closest('[data-red]')?.dataset.red;
    if (red) {
      const url = {
        whatsapp: `https://wa.me/?text=${enc(texto)}`,
        facebook: `https://www.facebook.com/sharer/sharer.php?u=${enc(ENLACE_DESCARGA)}`,
        telegram: `https://t.me/share/url?url=${enc(ENLACE_DESCARGA)}&text=${enc(texto.replace(ENLACE_DESCARGA, '').trim())}`,
        correo: `mailto:?subject=${enc('Programa gratuito para las Fichas de Trayectoria (Anexo 3)')}&body=${enc(texto)}`,
      }[red];
      if (red === 'facebook') {
        await api.portapapeles(texto);
        toast('Se abrirá Facebook. El mensaje ya está copiado: pégalo en tu publicación con Ctrl + V.', { duracion: 7000 });
      }
      api.shell.web(url);
      return;
    }
    if (e.target.closest('[data-copiar]')) {
      await api.portapapeles(texto);
      toast('Mensaje copiado. Pégalo donde quieras con Ctrl + V.');
    }
  };
}

// =====================================================================
// Sugerencias, errores y nuevas funciones
// =====================================================================
function bloqueSugerencias() {
  return `<div class="sugerencias">
    <p><b>¿Tienes una sugerencia, encontraste un error o quieres una nueva función?</b> Escríbenos a Muchik Media:</p>
    <div class="sug-botones">
      <button class="btn chico" data-acc="escribir-correo">${I.correo}${CORREO}</button>
      <button class="btn chico wa" data-acc="escribir-whatsapp">${I.whatsapp}WhatsApp ${WHATSAPP_VER}</button>
    </div>
  </div>`;
}
function escribirAMuchik(medio) {
  const v = S.info.version || '';
  const texto = `Hola Muchik Media 👋 Les escribo sobre MK Docente Studio (versión ${v}): `;
  if (medio === 'correo') {
    api.shell.web(`mailto:${CORREO}?subject=${encodeURIComponent(`MK Docente Studio ${v}: sugerencia o error`)}&body=${encodeURIComponent(texto)}`);
  } else {
    api.shell.web(`https://wa.me/${WHATSAPP}?text=${encodeURIComponent(texto)}`);
  }
}
function abrirSugerencias() {
  modal(`
    <div class="modal-cab"><h2>Sugerencias, errores y nuevas funciones</h2><button class="btn fantasma icono" data-cerrar>${I.x}</button></div>
    <div class="modal-cuerpo">
      <p style="margin-top:0">MK Docente Studio se mejora con lo que nos cuentan los docentes. Escríbenos si:</p>
      <ul class="lista-sug">
        <li>Encontraste un error o algo no funciona como esperabas.</li>
        <li>Tienes una idea para mejorar las fichas o los textos.</li>
        <li>Te gustaría una nueva función que facilite tu trabajo.</li>
      </ul>
      <p class="muted small">Si es un error, cuéntanos qué estabas haciendo y, si puedes, envía una captura de pantalla.</p>
      ${bloqueSugerencias()}
    </div>
    <div class="modal-pie"><button class="btn pri" data-cerrar>Cerrar</button></div>`, { clase: 'medio' });
}

// =====================================================================
// Colabora (invítame un café)
// =====================================================================
function comprobarQR() {
  const img = new Image();
  img.onload = () => {
    S.qr = true;
    const pie = $('.pie');
    if (pie && !$('.pie [data-acc="colabora"]')) pie.insertAdjacentHTML('beforeend', '<button class="btn chico cafe" data-acc="colabora">☕ Colabora</button>');
  };
  img.onerror = () => { S.qr = false; };
  img.src = 'img/yape-qr.png';
}
function abrirCafe(despuesDeDescargar = false) {
  const m = modal(`
    <div class="modal-cab"><span style="flex:1"></span><button class="btn fantasma icono" data-cerrar>${I.x}</button></div>
    <div class="modal-cuerpo cafe-modal">
      <div class="cafe-qr">
        <img class="qr" src="img/yape-qr.png" alt="Código QR de Yape">
        <p class="yape-nombre">Yape a nombre de <b>${esc(YAPE_NOMBRE)}</b></p>
        <p class="muted small">Abre Yape, elige «Escanear QR» y apunta a este código.</p>
      </div>
      <div class="cafe-txt">
        <div class="taza">☕</div>
        <h2>${despuesDeDescargar ? '¿Te ahorró tiempo? Invítame un café' : 'Invítame un café'}</h2>
        <p>MK Docente Studio es gratuito. Si te fue útil, puedes dejar una colaboración voluntaria por Yape, del monto que quieras. Con tu aporte sigo mejorándolo y agregando más herramientas para docentes.</p>
        <p class="muted small" style="margin-top:8px">¡Gracias por apoyar! · Muchik Media | Apps</p>
        ${bloqueSugerencias()}
      </div>
    </div>
    <div class="modal-pie"><span class="izq small">Otra forma de ayudar: compartirlo con tus colegas.</span>
      <button class="btn" data-acc="compartir">${I.compartir}Compartir</button><button class="btn pri" data-cerrar>Cerrar</button></div>`, { clase: 'cafe-caja' });
  m.el.addEventListener('click', (e) => { if (e.target.closest('[data-acc="compartir"]')) m.cerrar(); });
}

// =====================================================================
// Cuadros de ayuda al pasar el mouse
// =====================================================================
let tipEl = null;
function mostrarTip(ancla, texto) {
  if (!texto) return;
  if (!tipEl) { tipEl = document.createElement('div'); tipEl.className = 'tip'; document.body.appendChild(tipEl); }
  tipEl.textContent = texto;
  tipEl.style.display = 'block';
  const r = ancla.getBoundingClientRect();
  const w = tipEl.offsetWidth; const h = tipEl.offsetHeight;
  let x = Math.min(Math.max(10, r.left + r.width / 2 - w / 2), window.innerWidth - w - 10);
  let y = r.bottom + 8;
  if (y + h > window.innerHeight - 10) y = r.top - h - 8;
  tipEl.style.left = x + 'px';
  tipEl.style.top = Math.max(10, y) + 'px';
}
function ocultarTip() { if (tipEl) tipEl.style.display = 'none'; }
document.addEventListener('mouseover', (e) => {
  const t = e.target.closest?.('[data-tip]');
  if (t) mostrarTip(t, t.dataset.tip); else ocultarTip();
});
document.addEventListener('scroll', ocultarTip, true);

// Para pruebas automáticas
// Exportar documentos del modelo común (Word o PDF)
async function exportarModelos(modelos, nombre, titulo, formato, ok = 'Documento guardado.') {
  const espera = modalEspera('Preparando el documento…');
  let r;
  try {
    r = formato === 'pdf'
      ? await api.exportar.pdf({ html: documentoModelo(modelos, titulo), nombre })
      : await api.exportar.modeloDocx({ modelos, nombre, titulo });
  } catch (e) {
    espera.cerrar();
    toast('No se pudo guardar: ' + (e.message || e), { error: true });
    return null;
  }
  espera.cerrar();
  aviso(r, ok);
  return r;
}
// Las notas, el informe de progreso y las incidencias son del año escolar 2027
function avisoAnio() {
  const anio = Number(S.aula?.anio);
  if (!anio || anio >= CAL.ANIO) return '';
  return `<div class="aviso-cal">${I.alerta}<span>Esta aula es del año ${anio} y esta herramienta es para el año escolar ${CAL.ANIO}. Si es tu aula de ${CAL.ANIO}, cambia el año en «Tu aula»; si quieres seguir con estos estudiantes en ${CAL.ANIO}, usa «Pasar a ${anio + 1}» en «Mis aulas».</span></div>`;
}
const ctx = { S, $, $$, esc, I, api, guardar, guardarYa, modal, toast, confirmar, modalEspera, aviso, irPaso, tituloArchivo, tituloAula, exportarModelos, ajustarAltura, ajustarAlturas, avisoAnio };

window.__mk = { S, irPaso, abrirAula, irInicio, aplicarPerfil, revisarImportacion, fichasPara, documentoPDF, G, Imp, guardarYa, abrirCompartir, abrirCafe, mostrarTip, avisoGratuito,
  INF, RES, documentoModelo, agregarInforme, crearAulaSiguiente, datosTraspaso, importarDatos, pintarFormInforme, abrirRecibidas, pasarSiguienteAnio, verInforme,
  CAL, RG, INC, abrirHerramienta, exportarModelos, migrar, ctx };

iniciar();
