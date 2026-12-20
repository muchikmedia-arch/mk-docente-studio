'use strict';
// Actualizaciones desde GitHub Releases. El programa solo se conecta a
// internet para esto: al iniciar (si está activado) o cuando el docente
// pulsa "Buscar actualizaciones".
const { app, ipcMain } = require('electron');

let autoUpdater = null;
let obtenerVentana = () => null;

function enviar(tipo, datos = {}) {
  const w = obtenerVentana();
  if (w && !w.isDestroyed()) w.webContents.send('update:evento', { tipo, ...datos });
}

function cargar() {
  if (autoUpdater || !app.isPackaged) return autoUpdater;
  ({ autoUpdater } = require('electron-updater'));
  autoUpdater.autoDownload = false;
  autoUpdater.autoInstallOnAppQuit = true;
  autoUpdater.on('update-available', (info) => enviar('disponible', { version: info.version, notas: typeof info.releaseNotes === 'string' ? info.releaseNotes : '' }));
  autoUpdater.on('update-not-available', () => enviar('al-dia'));
  autoUpdater.on('download-progress', (p) => enviar('progreso', { porcentaje: Math.round(p.percent || 0) }));
  autoUpdater.on('update-downloaded', (info) => enviar('descargada', { version: info.version }));
  autoUpdater.on('error', (err) => enviar('error', { mensaje: String(err && err.message ? err.message : err).slice(0, 300) }));
  return autoUpdater;
}

function iniciar(getWin, leerAjustes) {
  obtenerVentana = getWin;
  ipcMain.handle('update:buscar', async () => {
    const u = cargar();
    if (!u) return { ok: false, mensaje: 'Las actualizaciones solo funcionan en la versión instalada.' };
    try {
      const r = await u.checkForUpdates();
      return { ok: true, version: r && r.updateInfo ? r.updateInfo.version : null, actual: app.getVersion() };
    } catch (err) {
      return { ok: false, mensaje: 'No se pudo verificar. Revisa tu conexión a internet e inténtalo más tarde.' };
    }
  });
  ipcMain.handle('update:descargar', async () => {
    const u = cargar();
    if (!u) return { ok: false };
    try { await u.downloadUpdate(); return { ok: true }; } catch (err) { return { ok: false, mensaje: String(err.message || err) }; }
  });
  ipcMain.handle('update:instalar', () => {
    const u = cargar();
    if (u) setImmediate(() => u.quitAndInstall(false, true));
    return true;
  });
  // Revisión automática unos segundos después de abrir
  if (app.isPackaged && leerAjustes().autoUpdate !== false) {
    setTimeout(() => {
      const u = cargar();
      if (u) u.checkForUpdates().catch(() => { /* sin internet: no pasa nada */ });
    }, 6000);
  }
}

module.exports = { iniciar };
