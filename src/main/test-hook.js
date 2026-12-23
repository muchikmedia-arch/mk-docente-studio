'use strict';
// Solo para pruebas internas (MKDS_TEST=1). No se incluye en el instalador.
const fs = require('fs');
const path = require('path');
const { app } = require('electron');
const { leerArchivoLista } = require('./importers');

const espera = (ms) => new Promise((r) => setTimeout(r, ms));

async function ejecutar(win) {
  const out = process.env.MKDS_TEST_OUT;
  const fixtures = process.env.MKDS_TEST_FIX;
  fs.mkdirSync(out, { recursive: true });
  win.setSize(1366, 820);
  win.show();
  await new Promise((r) => win.webContents.once('did-finish-load', r));
  await espera(900);
  const js = (code) => win.webContents.executeJavaScript(code, true);
  const foto = async (nombre) => {
    await espera(350);
    const img = await win.webContents.capturePage();
    fs.writeFileSync(path.join(out, nombre + '.png'), img.toPNG());
  };
  const errores = [];
  // Aviso de programa gratuito: debe aparecer al abrir
  const aviso = await js(`!!document.querySelector('#capa-modal .aviso-gratis')`);
  fs.writeFileSync(path.join(out, 'aviso.json'), JSON.stringify({ aviso }));
  if (!process.env.MKDS_TEST_GUIA) await foto('00-aviso');
  await js(`document.querySelector('#capa-modal').innerHTML = ''`);
  if (process.env.MKDS_TEST_GUIA) return capturasGuia(win, js, foto, out, fixtures);
  if (process.env.MKDS_TEST_CIERRE) {
    // Exporta un PDF y cierra la ventana: el programa debe terminar solo.
    await js(`document.querySelector('[data-nueva]').click()`);
    await espera(300);
    await js(`(() => { __mk.S.aula.estudiantes.push(__mk.G.nuevoEstudiante({ apellidos: 'PRUEBA', nombres: 'Ana' })); })()`);
    const r = await js(`(async () => { const f = __mk.fichasPara(__mk.S.aula.estudiantes); return await api.exportar.pdf({ html: __mk.documentoPDF(f), nombre: 'x', ruta: ${JSON.stringify(path.join(out, 'cierre.pdf'))} }); })()`);
    fs.writeFileSync(path.join(out, 'cierre.json'), JSON.stringify(r));
    win.close();
    return;
  }
  win.webContents.on('console-message', (_e, nivel, msg) => { if (nivel >= 2) errores.push(msg); });

  await foto('01-inicio');
  await js(`document.querySelector('[data-nueva]').click()`);
  await espera(300);
  await js(`(() => { const i = document.querySelector('#f-ie'); i.value = 'I.E. N.° 80123 San José'; i.dispatchEvent(new Event('input', {bubbles:true}));
    const s = document.querySelector('#f-seccion'); s.value = 'A'; s.dispatchEvent(new Event('input', {bubbles:true}));
    document.querySelector('[data-seg="grado"] [data-v="5"]').click(); })()`);
  await espera(300);
  await foto('02-aula');

  // Importar desde cada fuente y reportar cuántos detecta
  const resumen = {};
  for (const f of fs.readdirSync(fixtures)) {
    const r = await leerArchivoLista(path.join(fixtures, f));
    const n = await js(`(() => { const an = __mk.Imp.analizarFuente(${JSON.stringify(r)}.hojas ? {tipo:'tabla', filas:${JSON.stringify(r)}.hojas[0].filas} : ${JSON.stringify(r)});
      const l = __mk.Imp.construirEstudiantes(an.rows, an.mapping); return {n: l.length, map: an.mapping, primeros: l.slice(0,3)}; })()`);
    resumen[f] = n;
  }
  fs.writeFileSync(path.join(out, 'importaciones.json'), JSON.stringify(resumen, null, 2));

  await js(`document.querySelector('[data-paso="2"]').click()`);
  await espera(300);
  const siagie = await leerArchivoLista(path.join(fixtures, 'nomina-siagie.xlsx'));
  await js(`__mk.revisarImportacion(${JSON.stringify(siagie)}, 'nomina-siagie.xlsx')`);
  await foto('03-importar');
  await js(`document.querySelector('.modal [data-ok]').click()`);
  await espera(400);
  await foto('04-estudiantes');
  // Hermanos = 2 y lugar = 3 debe marcar error
  await js(`(() => { const tr = document.querySelector('.tabla-est tbody tr');
    const h = tr.querySelector('[data-c="hermanos"]'); h.value = '2'; h.dispatchEvent(new Event('input', {bubbles:true}));
    const l = tr.querySelector('[data-c="lugar"]'); l.value = '3'; l.dispatchEvent(new Event('input', {bubbles:true}));
    const ap = tr.querySelector('[data-c="apoderado"]'); ap.value = 'Rosa Condori (madre)'; ap.dispatchEvent(new Event('input', {bubbles:true}));
    const ce = tr.querySelector('[data-c="celular"]'); ce.value = '987654321'; ce.dispatchEvent(new Event('input', {bubbles:true})); })()`);
  await foto('04b-hermanos-error');
  const errH = await js(`__mk.G.errorHermanos(__mk.S.aula.estudiantes[0])`);
  await js(`(() => { const l = document.querySelector('.tabla-est tbody tr [data-c="lugar"]'); l.value = '2'; l.dispatchEvent(new Event('input', {bubbles:true})); })()`);
  const errH2 = await js(`__mk.G.errorHermanos(__mk.S.aula.estudiantes[0])`);
  fs.writeFileSync(path.join(out, 'hermanos.json'), JSON.stringify({ con_error: errH, corregido: errH2 }));

  await js(`document.querySelector('[data-paso="3"]').click()`);
  await espera(300);
  await foto('05-llenar-vacio');
  await js(`document.querySelector('[data-perfil="A"]').click()`);
  await espera(250);
  await foto('06-confirmar');
  await js(`document.querySelector('.modal [data-si]').click()`);
  await espera(300);
  // Diferencias de algunos estudiantes
  await js(`(() => { const ests = __mk.S.aula.estudiantes;
    ests[1].logros.MAT = 'C'; ests[1].logros.COM = 'B'; ests[1].necesidades = ['atencion','habitos']; ests[1].barreras = ['distancia']; ests[1].asistencia='O';
    ests[0].rasgos = ['responsable','lector','solidario']; ests[0].logros.MAT='AD'; ests[0].logros.COM='AD'; ests[0].logros.ART='AD';
    ests[2].logros = {MAT:'B',COM:'C',PS:'B',CYT:'B',ING:'C',ART:'A',EF:'A',REL:'B'}; ests[2].necesidades=['lectura','timidez']; ests[2].barreras=['ritmo','acompanamiento']; ests[2].viveCon={madre:true,padre:false,otro:true};
    __mk.irPaso(3); })()`);
  await espera(400);
  await js(`(() => { const ests = __mk.S.aula.estudiantes;
    ests[0].lectora = 'IN'; ests[1].lectora = 'LI'; ests[2].lectora = 'NL'; ests[1].faltas = '14'; ests[1].tardanzas = '6'; ests[2].conducta = '9';
    __mk.irPaso(3); })()`);
  await espera(300);
  await foto('07-llenar');
  await js(`document.querySelector('#grilla-marco').scrollLeft = 520; __mk.mostrarTip(document.querySelector('th[data-tip]'), document.querySelector('th[data-tip]').dataset.tip)`);
  await foto('07b-tooltip');
  // menú de columna
  await js(`document.querySelector('[data-colmenu="participa"]').click()`);
  await foto('08-menu-columna');
  await js(`document.querySelector('#pop').innerHTML=''`);
  await js(`document.querySelector('tr[data-id] [data-tags="rasgos"]').click()`);
  await foto('09-menu-tags');
  await js(`document.querySelector('#pop').innerHTML=''`);

  await js(`__mk.abrirCompartir()`);
  await foto('09b-compartir');
  await js(`document.querySelector('#capa-modal').innerHTML = ''`);
  await js(`__mk.abrirCafe(true)`);
  await foto('09c-cafe');
  await js(`document.querySelector('#capa-modal').innerHTML = ''; document.querySelector('[data-acc="sugerencias"]').click()`);
  await foto('09d-sugerencias');
  await js(`document.querySelector('#capa-modal').innerHTML = ''`);
  await js(`__mk.S.actual = __mk.S.aula.estudiantes[2].id; __mk.irPaso(4)`);
  await espera(500);
  await foto('10-revisar');
  await js(`document.querySelector('#papel .ed[data-campo="fortalezas"]').focus()`);
  await foto('11-editar');
  await js(`document.querySelector('#papel-marco').scrollTop = 1100`);
  await foto('12-revisar-abajo');

  // Exportar sin diálogos
  const r1 = await js(`(async () => { const f = __mk.fichasPara(__mk.S.aula.estudiantes); return await api.exportar.pdf({ html: __mk.documentoPDF(f), nombre: 'x', ruta: ${JSON.stringify(path.join(out, 'aula.pdf'))} }); })()`);
  const r2 = await js(`(async () => { const f = __mk.fichasPara(__mk.S.aula.estudiantes); return await api.exportar.docx({ fichas: f, nombre: 'x', ruta: ${JSON.stringify(path.join(out, 'aula.docx'))} }); })()`);
  const dirVarios = path.join(out, 'varios');
  fs.mkdirSync(dirVarios, { recursive: true });
  const r3 = await js(`(async () => { const f = __mk.fichasPara(__mk.S.aula.estudiantes.slice(0,3)); return await api.exportar.pdfVarios({ items: f.map(x => ({ html: __mk.documentoPDF([x]), nombre: x.archivo })), carpeta: 'x', ruta: ${JSON.stringify(dirVarios)} }); })()`);
  const r4 = await js(`(async () => { const f = __mk.fichasPara(__mk.S.aula.estudiantes.slice(0,3)); return await api.exportar.docxVarios({ fichas: f, carpeta: 'x', ruta: ${JSON.stringify(dirVarios)} }); })()`);
  fs.writeFileSync(path.join(out, 'fichas.json'), JSON.stringify(await js(`__mk.fichasPara(__mk.S.aula.estudiantes)`)));
  // Sin el logo del Minedu (opción desactivada)
  const r5 = await js(`(async () => { const f = __mk.fichasPara(__mk.S.aula.estudiantes.slice(0,1)).map(x => ({ ...x, encabezado: false }));
    const a = await api.exportar.pdf({ html: __mk.documentoPDF(f), nombre: 'x', ruta: ${JSON.stringify(path.join(out, 'sinlogo.pdf'))} });
    const b = await api.exportar.docx({ fichas: f, nombre: 'x', ruta: ${JSON.stringify(path.join(out, 'sinlogo.docx'))} });
    return { ok: !!(a.ok && b.ok) }; })()`);
  await js(`__mk.guardarYa()`);

  // Tema oscuro e inicio con aulas
  await js(`document.documentElement.dataset.theme='dark'; __mk.irInicio()`);
  await espera(500);
  await foto('13-inicio-oscuro');
  await js(`__mk.avisoGratuito()`);
  await foto('13b-aviso-oscuro');
  await js(`document.querySelector('#capa-modal').innerHTML = ''`);
  await js(`document.documentElement.dataset.theme='dark'; __mk.abrirAula(__mk.S.aulas[0].id)`);
  await espera(600);
  await foto('14-llenar-oscuro');
  await js(`document.querySelector('[data-acc="acerca"]').click()`);
  await foto('15-acerca');

  fs.writeFileSync(path.join(out, 'resultado.json'), JSON.stringify({ r1, r2, r3, r4, r5, errores }, null, 2));
  app.exit(0);
}

// Capturas limpias para la guía de uso
async function capturasGuia(win, js, foto, out, fixtures) {
  win.setContentSize(1280, 760);
  await espera(500);
  const limpio = `document.querySelector('#toasts').innerHTML='';`;
  await js(`__mk.avisoGratuito()`);
  await foto('g00-aviso');
  await js(`document.querySelector('#capa-modal').innerHTML = ''`);
  await foto('g01-inicio');
  await js(`document.querySelector('[data-nueva]').click()`);
  await espera(300);
  await js(`(() => { const i = document.querySelector('#f-ie'); i.value = 'I.E. N.° 80123 San José'; i.dispatchEvent(new Event('input', {bubbles:true}));
    const s = document.querySelector('#f-seccion'); s.value = 'A'; s.dispatchEvent(new Event('input', {bubbles:true}));
    const d = document.querySelector('#f-doc'); d.value = 'Prof. Ana Ruiz'; d.dispatchEvent(new Event('input', {bubbles:true}));
    document.querySelector('[data-seg="grado"] [data-v="5"]').click(); })()`);
  await espera(300);
  await foto('g02-aula');
  await js(`document.querySelector('[data-paso="2"]').click()`);
  await espera(300);
  await foto('g03-fuentes');
  const siagie = await leerArchivoLista(path.join(fixtures, 'nomina-siagie.xlsx'));
  await js(`__mk.revisarImportacion(${JSON.stringify(siagie)}, 'Nomina_5A_SIAGIE.xlsx')`);
  await foto('g04-importar');
  await js(`document.querySelector('.modal [data-ok]').click()`);
  await espera(400);
  await js(limpio);
  await foto('g05-estudiantes');
  await js(`document.querySelector('[data-paso="3"]').click()`);
  await espera(300);
  await js(`document.querySelector('[data-perfil="A"]').click()`);
  await espera(250);
  await foto('g06-confirmar');
  await js(`document.querySelector('.modal [data-si]').click()`);
  await espera(300);
  await js(`(() => { const ests = __mk.S.aula.estudiantes;
    ests[0].rasgos = ['responsable','lector','solidario']; ests[0].logros.MAT='AD'; ests[0].logros.COM='AD'; ests[0].lectora='CR';
    ests[1].logros.MAT = 'C'; ests[1].logros.COM = 'B'; ests[1].necesidades = ['atencion','habitos']; ests[1].barreras = ['distancia']; ests[1].asistencia='O'; ests[1].faltas='14'; ests[1].lectora='LI';
    ests[2].logros.COM = 'B'; ests[2].necesidades=['lectura','timidez']; ests[2].lectora='LI';
    ests.forEach((e, i) => { if (i > 2) e.lectora = 'IN'; });
    __mk.irPaso(3); })()`);
  await espera(400);
  await js(limpio);
  await foto('g07-llenar');
  await js(`document.querySelector('[data-colmenu="participa"]').click()`);
  await foto('g08-menu-columna');
  await js(`document.querySelector('#pop').innerHTML=''`);
  await js(`document.querySelector('tr[data-id] [data-tags="rasgos"]').click()`);
  await foto('g09-menu-tags');
  await js(`document.querySelector('#pop').innerHTML=''`);
  await js(`__mk.S.actual = __mk.S.aula.estudiantes[1].id; __mk.irPaso(4)`);
  await espera(600);
  await js(limpio);
  await foto('g10-revisar');
  await js(`document.querySelector('#papel-marco').scrollTop = 560; setTimeout(() => document.querySelector('#papel .ed[data-campo="fortalezas"]').focus(), 50)`);
  await espera(300);
  await foto('g11-editar');
  await js(`document.querySelector('#papel .ed[data-campo="fortalezas"]').blur(); __mk.abrirCompartir()`);
  await foto('g12-compartir');
  await js(`document.querySelector('#capa-modal').innerHTML = ''; __mk.abrirCafe(true)`);
  await foto('g13-cafe');
  await js(`document.querySelector('#capa-modal').innerHTML = ''`);
  require('electron').app.exit(0);
}

module.exports = { ejecutar };
