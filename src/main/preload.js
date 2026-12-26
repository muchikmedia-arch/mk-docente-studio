'use strict';
const { contextBridge, ipcRenderer } = require('electron');

const on = (canal, fn) => {
  const h = (_e, data) => fn(data);
  ipcRenderer.on(canal, h);
  return () => ipcRenderer.removeListener(canal, h);
};

contextBridge.exposeInMainWorld('api', {
  info: () => ipcRenderer.invoke('app:info'),
  ajustes: {
    leer: () => ipcRenderer.invoke('ajustes:leer'),
    guardar: (a) => ipcRenderer.invoke('ajustes:guardar', a),
  },
  aulas: {
    listar: () => ipcRenderer.invoke('aulas:listar'),
    abrir: (id) => ipcRenderer.invoke('aulas:abrir', id),
    guardar: (aula) => ipcRenderer.invoke('aulas:guardar', aula),
    eliminar: (id) => ipcRenderer.invoke('aulas:eliminar', id),
    exportarArchivo: (op) => ipcRenderer.invoke('aulas:exportarArchivo', op),
    importarArchivo: (op) => ipcRenderer.invoke('aulas:importarArchivo', op),
  },
  archivo: {
    elegir: (op) => ipcRenderer.invoke('archivo:elegir', op),
    leerLista: (ruta) => ipcRenderer.invoke('archivo:leerLista', ruta),
  },
  exportar: {
    pdf: (op) => ipcRenderer.invoke('exportar:pdf', op),
    pdfVarios: (op) => ipcRenderer.invoke('exportar:pdfVarios', op),
    docx: (op) => ipcRenderer.invoke('exportar:docx', op),
    docxVarios: (op) => ipcRenderer.invoke('exportar:docxVarios', op),
    modeloDocx: (op) => ipcRenderer.invoke('exportar:modeloDocx', op),
    alProgreso: (fn) => on('exportar:progreso', fn),
  },
  portapapeles: (texto) => ipcRenderer.invoke('portapapeles:escribir', texto),
  shell: {
    abrir: (ruta) => ipcRenderer.invoke('shell:abrir', ruta),
    mostrar: (ruta) => ipcRenderer.invoke('shell:mostrar', ruta),
    web: (url) => ipcRenderer.invoke('shell:web', url),
  },
  actualizar: {
    buscar: () => ipcRenderer.invoke('update:buscar'),
    descargar: () => ipcRenderer.invoke('update:descargar'),
    instalar: () => ipcRenderer.invoke('update:instalar'),
    alEvento: (fn) => on('update:evento', fn),
  },
});
