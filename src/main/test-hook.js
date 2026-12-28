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
  const js = async (code) => {
    try { return await win.webContents.executeJavaScript(code, true); } catch (e) {
      // Mostrar el error real del renderer para depurar
      const msg = await win.webContents.executeJavaScript(`(async () => { try { await (async () => { ${code} })(); return 'sin error al repetir'; } catch (err) { return String(err && err.stack || err); } })()`, true).catch(() => '?');
      fs.writeFileSync(path.join(out, 'error-js.txt'), code.slice(0, 600) + '\n---\n' + msg);
      throw e;
    }
  };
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

  // ------------------------------------------------ Informe pedagógico (Anexo 1)
  await js(`__mk.irPaso('informe')`);
  await espera(300);
  await foto('16-informe-vacio');
  await js(`(async () => { await __mk.agregarInforme(__mk.S.aula.estudiantes[2]); __mk.irPaso('informe'); })()`);
  await espera(400);
  await js(`(() => { const c = (sel) => { const el = document.querySelector(sel); if (!el) throw new Error('No hay ' + sel); el.click(); };
    c('[data-inf-seg="motivo"] [data-v="deteccion"]'); c('[data-inf-seg="diagnostico"] [data-v="no"]');
    c('[data-inf-todos="S"]'); c('[data-inf-obs="atencion"] [data-v="N"]'); c('[data-inf-obs="instrucciones"] [data-v="AV"]'); c('[data-inf-obs="emociones"] [data-v="AV"]');
    c('[data-inf-chip="estilo:visual"]'); c('[data-inf-chip="estilo:manipulativo"]');
    c('[data-inf-chip="bar.cur:metodologia"]'); c('[data-inf-chip="bar.org:transiciones"]');
    c('[data-inf-seg="expectativas"] [data-v="positivas"]'); c('[data-inf-chip="redes:abuelos"]');
    c('[data-inf-sugerir-aj]'); c('[data-inf-seg="pep"] [data-v="dua"]');
    c('[data-inf-chip="derivacion:psicologia"]'); c('[data-inf-chip="compromisos:casa"]'); c('[data-inf-chip="compromisos:reuniones"]');
    document.querySelector('#toasts').innerHTML = ''; })()`);
  await espera(300);
  await foto('17-informe');
  await js(`document.querySelector('#contenido').scrollTop = 900`);
  await foto('17b-informe-obs');
  await js(`document.querySelector('#contenido').scrollTop = 99999`);
  await foto('17c-informe-final');
  await js(`__mk.verInforme()`);
  await espera(300);
  await foto('18-informe-vista');
  await js(`document.querySelector('#capa-modal').innerHTML = ''`);
  const r6 = await js(`(async () => { const e = __mk.S.aula.estudiantes[2]; const m = __mk.INF.modeloInforme(e, __mk.S.aula);
    const a = await api.exportar.pdf({ html: __mk.documentoModelo([m], 'Informe'), nombre: 'x', ruta: ${JSON.stringify(path.join(out, 'informe.pdf'))} });
    const b = await api.exportar.modeloDocx({ modelos: [m], nombre: 'x', titulo: 'Informe', ruta: ${JSON.stringify(path.join(out, 'informe.docx'))} });
    return { ok: !!(a.ok && b.ok), falta: __mk.INF.faltaInforme(e.informe), comp: e.informe.competencias.length }; })()`);

  // ------------------------------------------------ Resumen del aula
  await js(`__mk.irPaso('resumen')`);
  await espera(500);
  await foto('19-resumen');
  await js(`document.querySelector('#contenido').scrollTop = 700`);
  await foto('19b-resumen-abajo');
  const r7 = await js(`(async () => { const m = __mk.RES.modeloResumen(__mk.S.aula);
    const a = await api.exportar.pdf({ html: __mk.documentoModelo([m], 'Resumen'), nombre: 'x', ruta: ${JSON.stringify(path.join(out, 'resumen.pdf'))} });
    const b = await api.exportar.modeloDocx({ modelos: [m], nombre: 'x', titulo: 'Resumen', ruta: ${JSON.stringify(path.join(out, 'resumen.docx'))} });
    const r = __mk.RES.calcularResumen(__mk.S.aula);
    return { ok: !!(a.ok && b.ok), prioridad: r.prioridad.length, conductaBaja: r.conductaBaja.length }; })()`);
  await js(`__mk.irPaso(4)`);
  await espera(400);
  await foto('19c-revisar-traspaso');

  // ------------------------------------------------ Archivo de traspaso
  const archivoTraspaso = path.join(out, 'traspaso.mkdocente');
  const idOriginal = await js(`__mk.S.aula.id`);
  const r8 = await js(`(async () => { await __mk.guardarYa(); return await api.aulas.exportarArchivo({ datos: __mk.datosTraspaso(__mk.S.aula), nombre: 'x', ruta: ${JSON.stringify(archivoTraspaso)} }); })()`);
  await js(`__mk.abrirRecibidas(${JSON.stringify(archivoTraspaso)})`);
  await espera(800);
  await foto('20-recibidas-resumen');
  const r9 = await js(`(() => { const a = __mk.S.aula; return { ok: !!a.recibido && a.id !== ${JSON.stringify(idOriginal)}, estudiantes: a.estudiantes.length,
    informe: !!a.estudiantes[2].informe, logros: Object.keys(a.estudiantes[2].logros).length, vista: __mk.S.paso }; })()`);

  // ------------------------------------------------ Pasar al siguiente año
  await js(`__mk.pasarSiguienteAnio(${JSON.stringify(idOriginal)})`);
  await espera(500);
  await foto('21-pasar');
  await js(`document.querySelector('.modal [data-ok]').click()`);
  await espera(900);
  await js(`document.querySelector('#toasts').innerHTML = ''`);
  await foto('22-resumen-origen');
  const r10 = await js(`(async () => { const a = __mk.S.aula; const e = a.estudiantes[2];
    await __mk.agregarInforme(e);
    return { ok: a.origen && a.origen.id === ${JSON.stringify(idOriginal)} && a.grado === '6' && !Object.keys(e.logros).length,
      anio: a.anio, base: e.informe.base && e.informe.base.anio, comp: e.informe.competencias.length, texto: document.querySelector('.res-papel') ? 'resumen' : 'sin resumen' }; })()`);
  await js(`__mk.guardarYa()`);
  const ruta = (n) => JSON.stringify(path.join(out, n));
  const exportar = (modelosJs, nombre, titulo) => js(`(async () => { const m = ${modelosJs};
    const a = await api.exportar.pdf({ html: __mk.documentoModelo(m, ${JSON.stringify(titulo)}), nombre: 'x', ruta: ${ruta(nombre + '.pdf')} });
    const b = await api.exportar.modeloDocx({ modelos: m, nombre: 'x', titulo: ${JSON.stringify(titulo)}, ruta: ${ruta(nombre + '.docx')} });
    return !!(a && a.ok && b && b.ok); })()`);

  // r11: Calendario 2027
  await js(`__mk.irPaso('calendario')`);
  await espera(500);
  await foto('23-calendario');
  await js(`(() => { const c = document.querySelector('#contenido'); c.querySelector('#cal-f').value = '2027-06-24'; c.querySelector('#cal-t').value = 'Fiesta patronal de San Juan'; c.querySelector('[data-cal-agregar]').click(); })()`);
  await js(`(() => { const c = document.querySelector('#contenido'); c.querySelector('#cal-f').value = '2027-10-12'; c.querySelector('#cal-t').value = 'Aniversario de la I.E.'; c.querySelector('#cal-sin [data-v="0"]').click(); c.querySelector('[data-cal-agregar]').click(); })()`);
  await espera(300);
  await foto('23b-calendario-propio');
  const r11 = await js(`(() => { const a = __mk.S.aula; const r = __mk.CAL.resumen(__mk.CAL.cfgDe(a));
    return { ok: r.lectivos === 184 && r.gestion === 22 && r.faltan === 1 && r.periodos.length === 4 && !!document.querySelector('.aviso-cal'), lectivos: r.lectivos, gestion: r.gestion, propios: a.calendario.propios.length }; })()`);
  r11.exp = await exportar('[__mk.CAL.modeloCalendario(__mk.S.aula)]', 'calendario', 'Calendarización');

  // r12: Registro de notas
  await js(`__mk.irPaso('notas')`);
  await espera(400);
  await js(`(() => { const ins = [...document.querySelectorAll('input[data-ev="e1"]')]; const v = ['15','8','12','18','20','10.5','14','9'];
    ins.forEach((el, i) => { el.value = v[i] || '13'; el.dispatchEvent(new Event('input', { bubbles: true })); });
    [...document.querySelectorAll('input[data-ev="e2"]')].forEach((el, i) => { el.value = String(10 + i); el.dispatchEvent(new Event('input', { bubbles: true })); }); })()`);
  await js(`(() => { const el = document.querySelector('input[data-ev="e3"]'); const dt = new DataTransfer(); dt.setData('text/plain', ${JSON.stringify('16\n17\n11\n13\n19\n7\n15\n12\n')});
    el.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true })); })()`);
  await espera(200);
  await foto('24-notas');
  const r12 = await js(`(() => { const a = __mk.S.aula; const RG = __mk.RG; const e0 = a.estudiantes[0], e5 = a.estudiantes[5];
    const p0 = RG.notaPeriodo(e0, a, 'P1', 'MAT'), p5 = RG.notaPeriodo(e5, a, 'P1', 'MAT');
    a.estudiantes.forEach((e, i) => { for (const p of ['P1', 'P2']) for (const ar of a.areas) { if (p === 'P1' && ar === 'MAT') continue; RG.evals(a, p, ar);
      const ra = RG.regArea(e, p, ar); ra.e.e1 = String(8 + ((i * 3 + ar.length + (p === 'P2' ? 2 : 0)) % 13)); ra.e.e2 = String(9 + ((i * 5 + ar.length) % 12)); }
      const r = RG.regP(e, 'P1'); r.cond = String(i === 1 ? 9 : 13 + (i % 7)); r.fi = String(i % 3); r.ti = String(i % 2); r.fj = '0'; r.tj = '0';
      const r2 = RG.regP(e, 'P2'); r2.cond = String(i === 1 ? 10 : 14 + (i % 6)); r2.fi = '1'; });
    __mk.guardarYa();
    return { ok: p0 === '14' && p5 === '11', p0, p5, chips: document.querySelectorAll('[data-reg-area]').length }; })()`);
  await js(`__mk.irPaso('notas')`);
  await espera(300);
  await js(`document.querySelector('[data-reg-p] [data-v="A"]').click()`);
  await espera(300);
  await foto('24b-notas-final');
  r12.aux = await exportar('__mk.S.aula.areas.map((ar) => __mk.RG.modeloRegistroArea(__mk.S.aula, "P1", ar))', 'registro-auxiliar', 'Registro auxiliar');
  r12.con = await exportar('[__mk.RG.modeloConsolidado(__mk.S.aula, "P1")]', 'consolidado', 'Consolidado');

  // r15 (antes que conducta): Incidencias
  await js(`__mk.irPaso('incidencias')`);
  await espera(300);
  await foto('28a-incidencias-vacio');
  const id1 = await js(`__mk.S.aula.estudiantes[1].id`);
  await js(`document.querySelector('[data-inc-nueva="leve"]').click()`);
  await espera(300);
  await js(`(() => { const f = document.querySelector('#inc-form'); const set = (sel, v) => { const el = f.querySelector(sel); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); el.dispatchEvent(new Event('change', { bubbles: true })); };
    set('[data-i="fecha"]', '2027-04-05'); set('[data-i="hora"]', '10:30');
    f.querySelector('[data-i-est="${id1}"]').click(); })()`);
  await espera(150);
  await js(`(() => { const f = document.querySelector('#inc-form'); const sel = f.querySelector('[data-i="falta"]'); sel.value = 'clase'; sel.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await espera(150);
  await js(`(() => { const f = document.querySelector('#inc-form'); const set = (sel, v) => { const el = f.querySelector(sel); el.value = v; el.dispatchEvent(new Event('input', { bubbles: true })); };
    set('[data-i="hechos"]', 'Durante la clase de Matemática se levantó varias veces de su sitio y conversó en voz alta mientras sus compañeros resolvían la ficha.');
    set('[data-i="accion"]', 'Le pedí volver a su sitio y conversamos al terminar la clase.');
    set('[data-i="version"]', 'Dijo que estaba ayudando a un compañero y que se distrajo.');
    f.querySelector('[data-i-medida="verbal"]').click(); })()`);
  await espera(150);
  await js(`(() => { const f = document.querySelector('#inc-form'); const el = f.querySelector('[data-i="familia.fecha"]'); el.value = '2027-04-05'; el.dispatchEvent(new Event('input', { bubbles: true }));
    const m = f.querySelector('[data-i="familia.medio"]'); m.value = 'cuaderno'; m.dispatchEvent(new Event('change', { bubbles: true })); })()`);
  await espera(200);
  await foto('27-incidencia-form');
  await js(`document.querySelector('.inc-form').scrollTop = 99999`);
  await foto('27b-incidencia-form-abajo');
  await js(`document.querySelector('[data-i-ok]').click()`);
  await espera(300);
  await js(`(() => { const a = __mk.S.aula; const ids = a.estudiantes.map((e) => e.id); const INC = __mk.INC;
    a.incidencias.push(INC.normalizar({ fecha: '2027-04-19', est: [${JSON.stringify(id1)}], tipo: 'leve', falta: 'acuerdos', hechos: 'No respetó su turno en la formación.', medidas: ['verbal'], familia: { fecha: '2027-04-19', medio: 'mensaje' } }, ids));
    a.incidencias.push(INC.normalizar({ fecha: '2027-05-03', est: [${JSON.stringify(id1)}], tipo: 'leve', falta: 'presentacion', hechos: 'Llegó sin el uniforme completo.', medidas: ['verbal'] }, ids));
    a.incidencias.push(INC.normalizar({ fecha: '2027-05-10', est: [ids[3], ids[4]], tipo: 'grave', falta: 'c', hechos: 'Usaron el celular durante el examen.' }, ids));
    a.incidencias.push(INC.normalizar({ fecha: '2027-05-12', est: [ids[0]], tipo: 'positiva', falta: 'ayuda', hechos: 'Ayudó a un compañero nuevo a ponerse al día.', familia: { fecha: '2027-05-12', medio: 'cuaderno' } }, ids));
    __mk.guardarYa(); __mk.irPaso('incidencias'); })()`);
  await espera(400);
  await foto('28-incidencias');
  const r15 = await js(`(() => { const a = __mk.S.aula; const al = __mk.INC.alertas(a, a.incidencias);
    const d = __mk.RG.descConducta(a.estudiantes[1], a, 'P1', a.incidencias);
    return { ok: a.incidencias.length === 5 && al.some((x) => x.tipo === 'leves-periodo') && al.some((x) => x.tipo === 'director') && /faltas leves/.test(d),
      n: a.incidencias.length, alertas: al.map((x) => x.tipo), desc: d.slice(0, 160), badge: document.querySelector('.seccion .cuenta.alerta')?.textContent || '' }; })()`);
  r15.acta = await exportar('[__mk.INC.modeloActa(__mk.S.aula.incidencias[0], __mk.S.aula)]', 'acta', 'Registro de incidencia');
  r15.com = await exportar('[__mk.INC.modeloComunicado(__mk.S.aula.incidencias[0], __mk.S.aula.estudiantes[1], __mk.S.aula), __mk.INC.modeloComunicado(__mk.S.aula.incidencias[4], __mk.S.aula.estudiantes[0], __mk.S.aula)]', 'comunicado', 'Comunicado');
  r15.reg = await exportar('[__mk.INC.modeloRegistroAula(__mk.S.aula, __mk.S.aula.incidencias, { desde: "2027-01-01", hasta: "2027-12-31", titulo: "Año escolar 2027" })]', 'registro-incidencias', 'Registro de incidencias');

  // r13: Conducta y asistencia
  await js(`__mk.irPaso('conducta')`);
  await espera(400);
  await js(`document.querySelector('[data-reg-p] [data-v="P1"]').click()`);
  await espera(300);
  await foto('25-conducta');
  const r13 = await js(`(() => { const ta = document.querySelectorAll('[data-desc]')[1]; return { ok: !!ta && /dificultades/.test(ta.value) && /faltas leves/.test(ta.value), txt: ta ? ta.value.slice(0, 120) : '' }; })()`);

  // r14: Informe de progreso
  await js(`__mk.irPaso('progreso')`);
  await espera(300);
  await js(`document.querySelector('[data-reg-p] [data-v="P1"]').click()`);
  await espera(200);
  await js(`document.querySelectorAll('[data-prog-est]')[1].click()`);
  await espera(300);
  await foto('26-progreso');
  await js(`document.querySelector('[data-prog-ver]').click()`);
  await espera(400);
  await foto('26b-progreso-vista');
  await js(`document.querySelector('#capa-modal').innerHTML = ''`);
  const r14 = await js(`(() => { const a = __mk.S.aula; const m = __mk.RG.modeloProgreso(a.estudiantes[1], a, 'P1', a.incidencias); const t = JSON.stringify(m);
    return { ok: t.includes('INFORME DE PROGRESO') && t.includes('Matemática') && t.includes('faltas leves'), lista: document.querySelectorAll('[data-prog-est]').length }; })()`);
  r14.p1 = await exportar('__mk.S.aula.estudiantes.slice(0, 3).map((e) => __mk.RG.modeloProgreso(e, __mk.S.aula, "P1", __mk.S.aula.incidencias))', 'progreso-p1', 'Informe de progreso');
  r14.anual = await exportar('[__mk.RG.modeloProgreso(__mk.S.aula.estudiantes[1], __mk.S.aula, "A", __mk.S.aula.incidencias)]', 'progreso-anual', 'Informe de progreso');

  // r16: el archivo de traspaso no lleva notas ni incidencias
  const r16 = await js(`(() => { const d = __mk.datosTraspaso(__mk.S.aula); return { ok: !('incidencias' in d.aula) && !('registro' in d.aula) && !d.aula.estudiantes.some((e) => 'registro' in e) && d.aula.estudiantes.length === 8 }; })()`);
  await js(`__mk.guardarYa()`);
  await js(`document.documentElement.dataset.theme='light'; __mk.irInicio()`);
  await espera(500);
  await foto('29-inicio-herramientas');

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

  // r17: escala literal (1.er grado): niveles AD, A, B, C
  const r17 = await js(`(async () => { const G = __mk.G; const a = G.nuevaAula({ nivel: 'primaria', grado: '1', seccion: 'B' });
    a.estudiantes = [G.nuevoEstudiante({ apellidos: 'ROJAS', nombres: 'Mía', sexo: 'F' }), G.nuevoEstudiante({ apellidos: 'SOTO', nombres: 'Leo', sexo: 'M' })];
    __mk.S.aula = a; __mk.irPaso('notas'); await new Promise((r) => setTimeout(r, 200));
    const sel = [...document.querySelectorAll('select[data-ev]')];
    const pon = (el, v) => { el.value = v; el.dispatchEvent(new Event('change', { bubbles: true })); };
    pon(sel[0], 'AD'); pon(sel[2], 'B'); pon(sel[4], 'A');
    const n = __mk.RG.notaPeriodo(a.estudiantes[0], a, 'P1', 'MAT');
    const m = JSON.stringify(__mk.RG.modeloProgreso(a.estudiantes[0], a, 'P1', []));
    return { ok: __mk.RG.escala(a) === 'literal' && n === 'A' && m.includes('Escala literal'), n, selects: sel.length }; })()`);
  await foto('32-notas-literal');
  await js(`document.querySelector('#capa-modal').innerHTML = ''`);

  // Oscuro: notas y calendario
  await js(`__mk.abrirAula(__mk.S.aulas.find((x) => x.anio === '2027').id, 'notas')`);
  await espera(600);
  await foto('30-notas-oscuro');
  await js(`__mk.irPaso('calendario')`);
  await espera(500);
  await foto('31-calendario-oscuro');

  fs.writeFileSync(path.join(out, 'resultado.json'), JSON.stringify({ r1, r2, r3, r4, r5, r6, r7, r8, r9, r10, r11, r12, r13, r14, r15, r16, r17, errores }, null, 2));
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

  // Herramientas: tarjeta de traspaso, informe pedagógico, resumen y pasar de año
  await js(`__mk.irPaso(4)`);
  await espera(500);
  await js(limpio);
  await foto('g14-traspaso');
  await js(`(async () => { await __mk.agregarInforme(__mk.S.aula.estudiantes[2]); __mk.irPaso('informe'); })()`);
  await espera(400);
  await js(`(() => { const c = (sel) => { const el = document.querySelector(sel); if (el) el.click(); };
    c('[data-inf-seg="motivo"] [data-v="deteccion"]'); c('[data-inf-seg="diagnostico"] [data-v="no"]');
    c('[data-inf-todos="S"]'); c('[data-inf-obs="atencion"] [data-v="N"]'); c('[data-inf-obs="instrucciones"] [data-v="AV"]');
    c('[data-inf-chip="estilo:visual"]'); c('[data-inf-chip="estilo:manipulativo"]');
    c('[data-inf-chip="bar.cur:metodologia"]'); c('[data-inf-seg="expectativas"] [data-v="positivas"]');
    c('[data-inf-sugerir-aj]'); c('[data-inf-seg="pep"] [data-v="dua"]'); c('[data-inf-chip="compromisos:reuniones"]'); })()`);
  await espera(300);
  await js(limpio + `document.querySelector('#contenido').scrollTop = 0`);
  await foto('g15-informe');
  await js(`(() => { const t = document.querySelector('.obs-tabla'); document.querySelector('#contenido').scrollTop = t ? t.getBoundingClientRect().top - 190 : 800; })()`);
  await espera(200);
  await foto('g16-informe-obs');
  await js(`__mk.irPaso('resumen')`);
  await espera(500);
  await js(limpio);
  await foto('g17-resumen');
  await js(`__mk.guardarYa()`);
  await js(`__mk.irInicio()`);
  await espera(500);
  await foto('g18-inicio-aulas');
  await js(`__mk.pasarSiguienteAnio(__mk.S.aulas[0].id)`);
  await espera(400);
  await foto('g19-pasar');
  // Herramientas 2027 en el aula nueva
  await js(`document.querySelector('.modal [data-ok]').click()`);
  await espera(700);
  await js(`(() => { const a = __mk.S.aula; const RG = __mk.RG; a.docente = 'Prof. Ana Ruiz';
    a.estudiantes.forEach((e, i) => { for (const ar of a.areas) { RG.evals(a, 'P1', ar); const ra = RG.regArea(e, 'P1', ar);
      ra.e.e1 = String(10 + ((i * 3 + ar.length) % 10)); ra.e.e2 = String(11 + ((i * 7 + ar.length) % 9)); ra.e.e3 = String(9 + ((i * 5 + ar.length * 2) % 11)); }
      const r = RG.regP(e, 'P1'); r.cond = String(i === 1 ? 10 : 13 + (i % 7)); r.fi = String(i % 3); r.fj = '0'; r.tj = '0'; r.ti = String(i % 2); });
    const ids = a.estudiantes.map((e) => e.id); const INC = __mk.INC;
    a.incidencias = [INC.normalizar({ fecha: '2027-04-05', est: [ids[1]], tipo: 'leve', falta: 'clase', hechos: 'Conversó en voz alta durante la lectura.', medidas: ['verbal'], familia: { fecha: '2027-04-05', medio: 'cuaderno' } }, ids),
      INC.normalizar({ fecha: '2027-04-21', est: [ids[1]], tipo: 'leve', falta: 'acuerdos', hechos: 'No respetó su turno en la formación.', medidas: ['verbal'] }, ids),
      INC.normalizar({ fecha: '2027-05-06', est: [ids[0]], tipo: 'positiva', falta: 'ayuda', hechos: 'Ayudó a un compañero nuevo a ponerse al día.', familia: { fecha: '2027-05-06', medio: 'cuaderno' } }, ids)];
    __mk.guardarYa(); __mk.irPaso('notas'); })()`);
  await espera(500);
  await js(limpio);
  await foto('g20-notas');
  await js(`__mk.irPaso('conducta')`);
  await espera(400);
  await js(limpio);
  await foto('g21-conducta');
  await js(`__mk.irPaso('progreso')`);
  await espera(300);
  await js(`document.querySelectorAll('[data-prog-est]')[1].click()`);
  await espera(300);
  await js(limpio);
  await foto('g22-progreso');
  await js(`__mk.irPaso('incidencias')`);
  await espera(300);
  await js(limpio);
  await foto('g24-incidencias');
  const idE = await js(`__mk.S.aula.estudiantes[3].id`);
  await js(`document.querySelector('[data-inc-nueva="leve"]').click()`);
  await espera(300);
  await js(`(() => { const f = document.querySelector('#inc-form'); f.querySelector('[data-i-est="${idE}"]').click(); })()`);
  await espera(150);
  await js(`(() => { const f = document.querySelector('#inc-form'); const sel = f.querySelector('[data-i="falta"]'); sel.value = 'presentacion'; sel.dispatchEvent(new Event('change', { bubbles: true }));
    const fe = f.querySelector('[data-i="fecha"]'); fe.value = '2027-05-10'; fe.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await espera(150);
  await js(`(() => { const f = document.querySelector('#inc-form'); const h = f.querySelector('[data-i="hechos"]'); h.value = 'Llegó sin el uniforme completo por tercera vez en el mes.'; h.dispatchEvent(new Event('input', { bubbles: true })); })()`);
  await espera(200);
  await foto('g23-incidencia');
  await js(`document.querySelector('#capa-modal').innerHTML = ''`);
  await js(`__mk.irPaso('calendario')`);
  await espera(400);
  await js(`(() => { const c = document.querySelector('#contenido'); c.querySelector('#cal-f').value = '2027-06-24'; c.querySelector('#cal-t').value = 'Fiesta patronal'; c.querySelector('[data-cal-agregar]').click(); })()`);
  await espera(400);
  await js(limpio);
  await foto('g25-calendario');
  await js(`__mk.guardarYa()`);
  await js(`__mk.irInicio()`);
  await espera(500);
  await foto('g26-inicio');
  require('electron').app.exit(0);
}

module.exports = { ejecutar };
