'use strict';
// MK Docente Studio — proceso principal
const { app, BrowserWindow, ipcMain, dialog, shell, protocol, net, Menu, nativeTheme, clipboard } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { pathToFileURL } = require('url');
const { leerArchivoLista } = require('./importers');
const { crearDocx } = require('./docx-export');
const { crearDocxModelo } = require('./docx-modelo');
const { plantillaEncabezado } = require('./logo');
const updater = require('./updater');

const APP_ROOT = path.join(__dirname, '..', '..');
const RENDERER = path.join(APP_ROOT, 'src', 'renderer');

// Fechas y horas de los formularios en formato peruano (dd/mm/aaaa, 24 h)
app.commandLine.appendSwitch('lang', 'es-PE');

protocol.registerSchemesAsPrivileged([
  { scheme: 'app', privileges: { standard: true, secure: true, supportFetchAPI: true, corsEnabled: true } },
]);

if (!app.requestSingleInstanceLock()) {
  app.quit();
  process.exit(0);
}

let win = null;

// ---------------------------------------------------------------- Rutas de datos
function carpetaDatos() {
  const base = process.env.MKDS_DATA_DIR || path.join(app.getPath('documents'), 'MK Docente Studio');
  const dir = path.join(base, 'Fichas de trayectoria');
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
const archivoAjustes = () => path.join(app.getPath('userData'), 'ajustes.json');

function leerAjustes() {
  try {
    return { tema: 'sistema', texto: 'normal', autoUpdate: true, ...JSON.parse(fs.readFileSync(archivoAjustes(), 'utf8')) };
  } catch {
    return { tema: 'sistema', texto: 'normal', autoUpdate: true };
  }
}
function escribirSeguro(file, data) {
  const tmp = file + '.tmp';
  fs.writeFileSync(tmp, data);
  fs.renameSync(tmp, file);
}
const idSeguro = (id) => String(id).replace(/[^a-zA-Z0-9_-]/g, '');

// Nombres de archivo: solo letras, dígitos, espacios y . _ -
function nombreArchivo(s) {
  return String(s || 'archivo')
    .normalize('NFC')
    .replace(/°|º/g, '')
    .replace(/[^\p{L}\p{N} ._-]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 120) || 'archivo';
}

// ---------------------------------------------------------------- Ventana
function crearVentana() {
  win = new BrowserWindow({
    width: 1320,
    height: 860,
    minWidth: 1024,
    minHeight: 680,
    show: false,
    title: 'MK Docente Studio',
    icon: path.join(APP_ROOT, 'build', 'icon.png'),
    backgroundColor: nativeTheme.shouldUseDarkColors ? '#14171f' : '#f4f6fb',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      spellcheck: process.platform === 'win32',
    },
  });
  // En Windows la ortografía usa el corrector del sistema (sin descargas).
  // En otros sistemas se desactiva para no descargar diccionarios de internet.
  if (process.platform !== 'win32') win.webContents.session.setSpellCheckerEnabled(false);
  win.loadURL('app://local/index.html');
  win.once('ready-to-show', () => {
    if (process.env.MKDS_TEST) return;
    win.maximize();
    win.show();
  });
  // Enlaces externos: abrir en el navegador del sistema
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (/^https:\/\//.test(url)) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e, url) => {
    if (!url.startsWith('app://')) e.preventDefault();
  });
  // Al cerrar la ventana principal se cierra todo el programa, incluida la
  // ventana oculta que se usa para generar los PDF (si quedaba abierta, el
  // programa seguía funcionando en segundo plano).
  win.on('closed', () => {
    win = null;
    cerrarVentanaPdf();
    app.quit();
  });
}

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  const aj = leerAjustes();
  nativeTheme.themeSource = aj.tema === 'oscuro' ? 'dark' : aj.tema === 'claro' ? 'light' : 'system';
  protocol.handle('app', (req) => {
    const u = new URL(req.url);
    let rel = decodeURIComponent(u.pathname).replace(/^\/+/, '');
    if (!rel) rel = 'index.html';
    const file = path.normalize(path.join(RENDERER, rel));
    if (!file.startsWith(RENDERER)) return new Response('No permitido', { status: 403 });
    return net.fetch(pathToFileURL(file).toString());
  });
  crearVentana();
  updater.iniciar(() => win, leerAjustes);
  if (process.env.MKDS_TEST) {
    try {
      require('./test-hook').ejecutar(win).catch((e) => { console.error(e); app.exit(1); });
    } catch (e) { console.error(e); }
  }
});

app.on('second-instance', () => {
  if (!win || win.isDestroyed()) {
    if (app.isReady()) crearVentana();
    return;
  }
  if (win.isMinimized()) win.restore();
  win.show();
  win.focus();
});
app.on('window-all-closed', () => app.quit());
app.on('before-quit', () => cerrarVentanaPdf());

// ---------------------------------------------------------------- IPC: información y ajustes
ipcMain.handle('app:info', () => ({
  version: app.getVersion(),
  empaquetado: app.isPackaged,
  carpetaDatos: carpetaDatos(),
  plataforma: process.platform,
}));
ipcMain.handle('ajustes:leer', () => leerAjustes());
ipcMain.handle('ajustes:guardar', (_e, aj) => {
  const nuevo = { ...leerAjustes(), ...aj };
  fs.mkdirSync(path.dirname(archivoAjustes()), { recursive: true });
  escribirSeguro(archivoAjustes(), JSON.stringify(nuevo, null, 2));
  nativeTheme.themeSource = nuevo.tema === 'oscuro' ? 'dark' : nuevo.tema === 'claro' ? 'light' : 'system';
  return nuevo;
});

// ---------------------------------------------------------------- IPC: aulas guardadas
ipcMain.handle('aulas:listar', () => {
  const dir = carpetaDatos();
  const out = [];
  for (const f of fs.readdirSync(dir)) {
    if (!f.endsWith('.json')) continue;
    try {
      const a = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
      out.push({
        id: a.id, nivel: a.nivel, grado: a.grado, seccion: a.seccion, anio: a.anio, ie: a.ie,
        estudiantes: (a.estudiantes || []).length, modificado: a.modificado,
        origen: a.origen ? { id: a.origen.id, anio: a.origen.anio } : null,
        recibido: a.recibido ? { de: a.recibido.de || '', fecha: a.recibido.fecha || '' } : null,
        informes: (a.estudiantes || []).filter((e) => e && e.informe).length,
      });
    } catch { /* archivo dañado: se ignora */ }
  }
  out.sort((x, y) => String(y.modificado).localeCompare(String(x.modificado)));
  return out;
});
ipcMain.handle('aulas:abrir', (_e, id) => {
  const f = path.join(carpetaDatos(), idSeguro(id) + '.json');
  return JSON.parse(fs.readFileSync(f, 'utf8'));
});
ipcMain.handle('aulas:guardar', (_e, aula) => {
  const f = path.join(carpetaDatos(), idSeguro(aula.id) + '.json');
  escribirSeguro(f, JSON.stringify(aula));
  return true;
});
ipcMain.handle('aulas:eliminar', (_e, id) => {
  const dir = carpetaDatos();
  const f = path.join(dir, idSeguro(id) + '.json');
  const pap = path.join(dir, 'Papelera');
  fs.mkdirSync(pap, { recursive: true });
  if (fs.existsSync(f)) fs.renameSync(f, path.join(pap, `${idSeguro(id)}-${Date.now()}.json`));
  return true;
});

// Archivo de traspaso (.mkdocente): el docente se lo entrega al del siguiente año
const EXT_TRASPASO = 'mkdocente';
ipcMain.handle('aulas:exportarArchivo', async (_e, { datos, nombre, ruta }) => {
  let file = ruta;
  if (!file) {
    const r = await dialog.showSaveDialog(win, {
      title: 'Guardar archivo para el docente del próximo año',
      defaultPath: path.join(app.getPath('documents'), nombreArchivo(nombre) + '.' + EXT_TRASPASO),
      filters: [{ name: 'Fichas de MK Docente Studio', extensions: [EXT_TRASPASO] }],
    });
    if (r.canceled) return { cancelado: true };
    file = r.filePath;
  }
  fs.writeFileSync(file, JSON.stringify(datos), 'utf8');
  return { ok: true, ruta: file };
});
ipcMain.handle('aulas:importarArchivo', async (_e, { ruta } = {}) => {
  let file = ruta;
  if (!file) {
    const r = await dialog.showOpenDialog(win, {
      title: 'Abrir las fichas que te entregaron',
      properties: ['openFile'],
      filters: [{ name: 'Fichas de MK Docente Studio', extensions: [EXT_TRASPASO, 'json'] }],
    });
    if (r.canceled) return { cancelado: true };
    file = r.filePaths[0];
  }
  try {
    if (fs.statSync(file).size > 20 * 1024 * 1024) return { error: 'El archivo es demasiado grande para ser un archivo de fichas.' };
    return { datos: JSON.parse(fs.readFileSync(file, 'utf8')), nombre: path.basename(file) };
  } catch {
    return { error: 'No se pudo leer el archivo. Verifica que sea un archivo de fichas de MK Docente Studio (.mkdocente).' };
  }
});

// ---------------------------------------------------------------- IPC: abrir y leer listas
ipcMain.handle('archivo:elegir', async (_e, { titulo, filtros }) => {
  const r = await dialog.showOpenDialog(win, {
    title: titulo || 'Elegir archivo',
    properties: ['openFile'],
    filters: filtros || [{ name: 'Todos', extensions: ['*'] }],
  });
  return r.canceled ? null : r.filePaths[0];
});
ipcMain.handle('archivo:leerLista', async (_e, ruta) => {
  try {
    return await leerArchivoLista(ruta);
  } catch (err) {
    return { error: err.message || String(err) };
  }
});

// ---------------------------------------------------------------- IPC: exportar PDF
let ventanaPdf = null;
function cerrarVentanaPdf() {
  if (ventanaPdf && !ventanaPdf.isDestroyed()) ventanaPdf.destroy();
  ventanaPdf = null;
}
async function htmlAPdf(html) {
  if (!ventanaPdf || ventanaPdf.isDestroyed()) {
    ventanaPdf = new BrowserWindow({ show: false, webPreferences: { sandbox: true, javascript: false, spellcheck: false } });
  }
  const tmp = path.join(os.tmpdir(), `mkds-${process.pid}-${Date.now()}.html`);
  fs.writeFileSync(tmp, html, 'utf8');
  try {
    await ventanaPdf.loadFile(tmp);
    // Con el logo del Minedu, este se dibuja en el margen superior de cada página.
    const conLogo = html.includes('<meta name="mk-logo" content="1">');
    return await ventanaPdf.webContents.printToPDF({
      pageSize: 'A4', printBackground: true, preferCSSPageSize: true,
      margins: { marginType: 'none' },
      ...(conLogo ? { displayHeaderFooter: true, headerTemplate: plantillaEncabezado(), footerTemplate: '<div></div>' } : {}),
    });
  } finally {
    fs.rm(tmp, { force: true }, () => {});
  }
}

async function elegirGuardar(nombre, ext, titulo) {
  const r = await dialog.showSaveDialog(win, {
    title: titulo,
    defaultPath: path.join(app.getPath('documents'), nombreArchivo(nombre) + '.' + ext),
    filters: [ext === 'pdf' ? { name: 'PDF', extensions: ['pdf'] } : { name: 'Documento de Word', extensions: ['docx'] }],
  });
  return r.canceled ? null : r.filePath;
}
async function elegirCarpeta(nombre) {
  const r = await dialog.showOpenDialog(win, {
    title: 'Elige dónde guardar la carpeta con las fichas',
    defaultPath: app.getPath('documents'),
    properties: ['openDirectory', 'createDirectory'],
  });
  if (r.canceled) return null;
  let dir = path.join(r.filePaths[0], nombreArchivo(nombre));
  let i = 2;
  while (fs.existsSync(dir)) dir = path.join(r.filePaths[0], `${nombreArchivo(nombre)} (${i++})`);
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
function progreso(n, total) {
  if (win && !win.isDestroyed()) win.webContents.send('exportar:progreso', { n, total });
}

ipcMain.handle('exportar:pdf', async (_e, { html, nombre, ruta }) => {
  const file = ruta || (await elegirGuardar(nombre, 'pdf', 'Guardar PDF'));
  if (!file) return { cancelado: true };
  try {
    fs.writeFileSync(file, await htmlAPdf(html));
  } finally {
    cerrarVentanaPdf();
  }
  return { ok: true, ruta: file };
});
ipcMain.handle('exportar:pdfVarios', async (_e, { items, carpeta, ruta }) => {
  const dir = ruta || (await elegirCarpeta(carpeta));
  if (!dir) return { cancelado: true };
  let n = 0;
  try {
    for (const it of items) {
      const buf = await htmlAPdf(it.html);
      fs.writeFileSync(path.join(dir, nombreArchivo(it.nombre) + '.pdf'), buf);
      progreso(++n, items.length);
    }
  } finally {
    cerrarVentanaPdf();
  }
  return { ok: true, ruta: dir, total: n, carpeta: true };
});
ipcMain.handle('exportar:docx', async (_e, { fichas, nombre, ruta }) => {
  const file = ruta || (await elegirGuardar(nombre, 'docx', 'Guardar documento de Word'));
  if (!file) return { cancelado: true };
  fs.writeFileSync(file, await crearDocx(fichas));
  return { ok: true, ruta: file };
});
ipcMain.handle('exportar:docxVarios', async (_e, { fichas, carpeta, ruta }) => {
  const dir = ruta || (await elegirCarpeta(carpeta));
  if (!dir) return { cancelado: true };
  let n = 0;
  for (const f of fichas) {
    fs.writeFileSync(path.join(dir, nombreArchivo(f.archivo) + '.docx'), await crearDocx([f]));
    progreso(++n, fichas.length);
  }
  return { ok: true, ruta: dir, total: n, carpeta: true };
});

// Informe pedagógico y Resumen del aula (modelo de documento)
ipcMain.handle('exportar:modeloDocx', async (_e, { modelos, nombre, titulo, ruta }) => {
  const file = ruta || (await elegirGuardar(nombre, 'docx', 'Guardar documento de Word'));
  if (!file) return { cancelado: true };
  fs.writeFileSync(file, await crearDocxModelo(modelos, titulo));
  return { ok: true, ruta: file };
});

// ---------------------------------------------------------------- IPC: abrir archivos y enlaces
ipcMain.handle('shell:abrir', (_e, ruta) => shell.openPath(ruta));
ipcMain.handle('shell:mostrar', (_e, ruta) => shell.showItemInFolder(ruta));
// Solo se abren en el navegador enlaces conocidos (web de Muchik Media, GitHub y redes para compartir)
const WEB_PERMITIDA = /^https:\/\/(www\.)?(muchikmedia\.com|github\.com|wa\.me|api\.whatsapp\.com|facebook\.com|t\.me)(\/|$)/;
ipcMain.handle('shell:web', (_e, url) => {
  if (WEB_PERMITIDA.test(url) || /^mailto:/.test(url)) shell.openExternal(url);
});
ipcMain.handle('portapapeles:escribir', (_e, texto) => { clipboard.writeText(String(texto || '')); return true; });
