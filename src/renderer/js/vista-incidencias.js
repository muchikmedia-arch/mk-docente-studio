// Pantalla: Incidencias y conducta
import * as INC from './incidencias.js';
import * as CAL from './calendario.js';
import { nombreLista, nombreCompleto } from './generator.js';

const F = { periodo: 'todo', est: '', tipo: '' };

export function vistaIncidencias(cont, ctx) {
  const { S, esc, I } = ctx;
  const a = S.aula;
  a.incidencias = INC.normalizarLista(a.incidencias, a);
  const ps = CAL.periodosAula(a);

  const filtrar = () => {
    let l = [...a.incidencias];
    const p = ps.find((x) => x.id === F.periodo);
    if (p) {
      const sig = ps.find((x) => x.n === p.n + 1);
      const hasta = sig ? CAL.sumar(sig.ini, -1) : `${CAL.ANIO}-12-31`;
      const desde = p.n === 1 ? `${CAL.ANIO}-01-01` : p.ini;
      l = l.filter((i) => i.fecha >= desde && i.fecha <= hasta);
    }
    if (F.est) l = l.filter((i) => i.est.includes(F.est));
    if (F.tipo) l = l.filter((i) => i.tipo === F.tipo);
    return l.sort((x, y) => (x.fecha < y.fecha ? 1 : x.fecha > y.fecha ? -1 : 0));
  };

  const pintar = () => {
    const alertas = INC.alertas(a, a.incidencias);
    const l = filtrar();
    const nombreEst = (id) => { const e = a.estudiantes.find((x) => x.id === id); return e ? nombreLista(e) : ''; };
    cont.innerHTML = `<div class="pagina">
      <div class="cab"><div><h1>Incidencias y conducta</h1>
        <p>Registra las faltas y las conductas positivas como piden los Lineamientos para la gestión de la disciplina escolar (D.S. N.° 021-2026-MINEDU): los hechos, la versión del estudiante, la medida correctiva y la comunicación a la familia. Todo queda en esta PC.</p></div>
        <div class="fila-btns"><button class="btn" data-inc-nueva="positiva">${I.check}Reconocer conducta positiva</button><button class="btn pri" data-inc-nueva="leve">${I.mas}Registrar incidencia</button></div></div>
      ${ctx.avisoAnio()}
      ${alertas.length ? `<div class="tarjeta inc-alertas"><b>${I.alerta}Para atender</b><ul>${alertas.map((x) => `<li>${x.est ? `<b>${esc(nombreLista(x.est))}:</b> ` : ''}${esc(x.texto)}</li>`).join('')}</ul></div>` : ''}
      <div class="tarjeta reg-barra inc-filtros">
        <select class="input" data-f="periodo"><option value="todo">Todo el año</option>${ps.map((p) => `<option value="${p.id}" ${F.periodo === p.id ? 'selected' : ''}>${esc(p.nombre)}</option>`).join('')}</select>
        <select class="input" data-f="est"><option value="">Todos los estudiantes</option>${a.estudiantes.map((e) => `<option value="${e.id}" ${F.est === e.id ? 'selected' : ''}>${esc(nombreLista(e))}</option>`).join('')}</select>
        <select class="input" data-f="tipo"><option value="">Todos los tipos</option>${INC.TIPOS.map((t) => `<option value="${t.v}" ${F.tipo === t.v ? 'selected' : ''}>${esc(t.l)}</option>`).join('')}</select>
        <span style="flex:1"></span>
        <span class="muted small">Registro del aula:</span><button class="btn chico" data-inc-reg="docx"><span class="ext doc">W</span>Word</button><button class="btn chico" data-inc-reg="pdf"><span class="ext pdf">PDF</span>PDF</button>
      </div>
      ${l.length ? `<div class="tarjeta inc-lista"><table class="inc-tabla"><thead><tr><th>Fecha</th><th>Estudiante(s)</th><th>Tipo</th><th>Descripción</th><th>Familia</th><th></th></tr></thead><tbody>
        ${l.map((i) => {
          const pend = INC.pendientes(i);
          return `<tr data-inc-abrir="${i.id}" tabindex="0">
            <td class="nw">${esc(CAL.fechaTexto(i.fecha))}</td>
            <td>${i.est.map((id) => esc(nombreEst(id))).join('<br>') || '<span class="muted">—</span>'}</td>
            <td><span class="tipo-inc t-${i.tipo}">${esc(INC.TIPO_LABEL[i.tipo])}</span></td>
            <td>${esc(INC.faltaLabel(i))}${i.hechos ? `<div class="muted small recorte">${esc(i.hechos)}</div>` : ''}</td>
            <td class="nw">${INC.esFalta(i) ? (i.familia.fecha ? `<span class="ok-txt">${I.check}${esc(CAL.fechaCorta(i.familia.fecha))}</span>` : '<span class="falta-txt">Pendiente</span>') : (i.familia.fecha ? `<span class="ok-txt">${I.check}</span>` : '')}</td>
            <td class="nw">${pend.length ? `<span class="estado-p" title="Falta: ${esc(pend.join(', '))}">${pend.length} pendiente${pend.length === 1 ? '' : 's'}</span>` : '<span class="ok-txt">Completa</span>'}</td>
          </tr>`;
        }).join('')}</tbody></table></div>`
    : `<div class="tarjeta pad inf-vacio"><div class="inf-vacio-ic">${I.alerta}</div>
        <h2>${a.incidencias.length ? 'No hay incidencias con estos filtros' : 'Aún no hay incidencias registradas'}</h2>
        <p class="muted">Cuando un estudiante cometa una falta, regístrala aquí: el programa arma el acta, el comunicado para la familia y te avisa cuando un estudiante acumula faltas. También puedes reconocer las conductas positivas.</p></div>`}
    </div>`;
  };

  cont.onchange = (e) => {
    const f = e.target.closest('[data-f]');
    if (f) { F[f.dataset.f] = f.value; pintar(); }
  };
  cont.onclick = async (e) => {
    const n = e.target.closest('[data-inc-nueva]');
    if (n) return editor(INC.nuevaIncidencia({ tipo: n.dataset.incNueva, est: F.est ? [F.est] : [] }), true);
    const ab = e.target.closest('[data-inc-abrir]');
    if (ab) { const i = a.incidencias.find((x) => x.id === ab.dataset.incAbrir); if (i) return editor(structuredClone(i), false); }
    const r = e.target.closest('[data-inc-reg]');
    if (r) return exportarRegistro(r.dataset.incReg);
  };
  cont.onkeydown = (e) => {
    const ab = e.target.closest('[data-inc-abrir]');
    if (ab && e.key === 'Enter') ab.click();
  };

  async function exportarRegistro(formato) {
    await ctx.guardarYa();
    const p = ps.find((x) => x.id === F.periodo);
    let desde = `${CAL.ANIO}-01-01`, hasta = `${CAL.ANIO}-12-31`, titulo = `Año escolar ${CAL.ANIO}`;
    if (p) {
      const sig = ps.find((x) => x.n === p.n + 1);
      desde = p.n === 1 ? desde : p.ini;
      hasta = sig ? CAL.sumar(sig.ini, -1) : hasta;
      titulo = `${p.nombre.charAt(0).toUpperCase() + p.nombre.slice(1)} ${CAL.ANIO}`;
    }
    const lista = F.est ? a.incidencias.filter((i) => i.est.includes(F.est)) : a.incidencias;
    ctx.exportarModelos([INC.modeloRegistroAula(a, lista, { desde, hasta, titulo })], `Registro de incidencias ${titulo} - ${ctx.tituloArchivo(a)}`, 'Registro de incidencias', formato, 'Registro de incidencias guardado.');
  }

  // ------------------------------------------------------------------ editor
  function editor(inc, nueva) {
    const sel = (lista, v) => lista.map((o) => `<option value="${o.id}" ${v === o.id ? 'selected' : ''}>${esc(o.t)}</option>`).join('');
    const cuerpo = () => {
      const positiva = inc.tipo === 'positiva';
      const grave = inc.tipo === 'grave' || inc.tipo === 'muy_grave';
      const faltas = INC.listaFaltas(inc.tipo);
      const ests = inc.est.map((id) => a.estudiantes.find((x) => x.id === id)).filter(Boolean);
      return `
      <div class="fila3">
        <div class="campo"><label for="i-fecha">Fecha</label><input type="date" class="input" id="i-fecha" data-i="fecha" value="${esc(inc.fecha)}" min="${CAL.ANIO - 1}-01-01" max="${CAL.ANIO + 1}-12-31"></div>
        <div class="campo"><label for="i-hora">Hora</label><input type="time" class="input" id="i-hora" data-i="hora" value="${esc(inc.hora)}"></div>
        <div class="campo"><label for="i-lugar">Lugar</label><select class="input" id="i-lugar" data-i="lugar">${sel(INC.LUGARES, inc.lugar)}</select>
          ${inc.lugar === 'otro' ? `<input class="input" style="margin-top:6px" data-i="lugarOtro" value="${esc(inc.lugarOtro)}" maxlength="80" placeholder="¿Dónde?">` : ''}</div>
      </div>
      <div class="campo"><span class="lbl">Tipo</span><div class="seg" data-i-tipo>${INC.TIPOS.map((t) => `<button class="${inc.tipo === t.v ? 'on' : ''} tb-${t.v}" data-v="${t.v}">${esc(t.l)}</button>`).join('')}</div>
        ${grave ? '<p class="nota-inc">Las faltas graves y muy graves las atiende el director: infórmale en un máximo de 24 horas. Si hay violencia, también se reporta según los protocolos de la I.E.</p>' : ''}
        ${inc.tipo === 'leve' ? '<p class="muted small" style="margin:6px 0 0">Las faltas leves las define el Reglamento Interno de tu I.E. Tú decides la medida correctiva.</p>' : ''}</div>
      <div class="campo"><span class="lbl">Estudiante${positiva ? '(s)' : '(s) involucrado(s)'}</span>
        <input class="input buscar-inc" placeholder="Buscar por nombre…" data-i-buscar>
        <div class="chips-sel inc-ests">${a.estudiantes.map((e) => `<button class="chip-sel ${inc.est.includes(e.id) ? 'on' : ''}" data-i-est="${e.id}">${inc.est.includes(e.id) ? I.check : ''}${esc(nombreLista(e))}</button>`).join('')}</div></div>
      <div class="campo"><label for="i-falta">${positiva ? 'Conducta positiva' : 'Falta'}</label>
        <select class="input" id="i-falta" data-i="falta"><option value="">Elige…</option>${sel(faltas, inc.falta)}</select>
        ${inc.falta === 'otra' ? `<input class="input" style="margin-top:6px" data-i="faltaTxt" value="${esc(inc.faltaTxt)}" maxlength="200" placeholder="${positiva ? 'Describe la conducta' : 'Según tu Reglamento Interno'}">` : ''}
        ${grave ? '<p class="muted small" style="margin:6px 0 0">Resumen de la lista del D.S. N.° 021-2026-MINEDU. Revisa el texto completo en el Reglamento Interno de tu I.E.</p>' : ''}</div>
      <div class="campo"><label for="i-hechos">${positiva ? '¿Qué hizo?' : 'Descripción objetiva de los hechos'}</label>
        <textarea class="input" id="i-hechos" rows="3" data-i="hechos" maxlength="4000" placeholder="${positiva ? 'Cuenta brevemente lo que hizo.' : 'Escribe solo lo que pasó: qué, cuándo y dónde, sin opiniones ni adjetivos.'}">${esc(inc.hechos)}</textarea></div>
      ${positiva ? '' : `
      <div class="campo"><label for="i-testigos">Testigos <span class="muted small">(opcional)</span></label><input class="input" id="i-testigos" data-i="testigos" value="${esc(inc.testigos)}" maxlength="400"></div>
      <div class="fila2">
        <div class="campo"><label for="i-accion">Acción inmediata del docente</label><textarea class="input" id="i-accion" rows="2" data-i="accion" maxlength="1500" placeholder="Ej.: Detuve la situación y conversé con los estudiantes por separado.">${esc(inc.accion)}</textarea></div>
        <div class="campo"><label for="i-version">Versión del estudiante y de su familia</label><textarea class="input" id="i-version" rows="2" data-i="version" maxlength="3000" placeholder="Escúchala y anótala antes de decidir la medida.">${esc(inc.version)}</textarea></div>
      </div>`}
      ${inc.tipo === 'leve' ? `<div class="campo"><span class="lbl">Medida correctiva</span>
        <div class="chips-sel">${INC.MEDIDAS.map((m) => `<button class="chip-sel ${inc.medidas.includes(m.id) ? 'on' : ''}" data-i-medida="${m.id}">${inc.medidas.includes(m.id) ? I.check : ''}${esc(m.t)}</button>`).join('')}</div>
        <input class="input" style="margin-top:8px" data-i="medidaTxt" value="${esc(inc.medidaTxt)}" maxlength="600" placeholder="Otra acción (opcional): conversación con el estudiante, compromiso escrito…">
        <p class="muted small" style="margin:6px 0 0">Está prohibido el castigo físico o humillante.</p></div>` : ''}
      ${grave ? `<div class="fila2"><div class="campo"><label for="i-dir">Informé al director el</label><input type="date" class="input" id="i-dir" data-i="director" value="${esc(inc.director)}"></div>
        <div class="campo"><label for="i-medtxt">Acciones del docente <span class="muted small">(opcional)</span></label><input class="input" id="i-medtxt" data-i="medidaTxt" value="${esc(inc.medidaTxt)}" maxlength="600"></div></div>` : ''}
      <div class="fila2">
        <div class="campo"><label for="i-ffam">Comuniqué a la familia el</label><input type="date" class="input" id="i-ffam" data-i="familia.fecha" value="${esc(inc.familia.fecha)}"></div>
        <div class="campo"><label for="i-medio">Medio</label><select class="input" id="i-medio" data-i="familia.medio"><option value="">Elige…</option>${sel(INC.MEDIOS, inc.familia.medio)}</select></div>
      </div>
      ${positiva ? '' : `<div class="campo"><label for="i-comp">Compromisos y seguimiento</label><textarea class="input" id="i-comp" rows="2" data-i="compromisos" maxlength="2000">${esc(inc.compromisos)}</textarea></div>`}
      ${ests.length ? `<div class="campo inc-comunicados"><span class="lbl">${positiva ? 'Felicitación para la familia' : 'Comunicado para la familia'}</span>
        <p class="muted small" style="margin:0 0 8px">Uno por estudiante. No escribas aquí nombres de otros estudiantes.</p>
        ${ests.map((e) => {
          const manual = typeof inc.manual['msg_' + e.id] === 'string';
          return `<div class="inc-com"><b>${esc(nombreCompleto(e, 'nombres'))}</b>
            <div class="txt-auto ${manual ? 'manual' : ''}"><textarea class="input" rows="3" data-i-msg="${e.id}">${esc(INC.mensaje(inc, e, a))}</textarea>
            <div class="txt-auto-acc">${manual ? `<button class="btn chico fantasma" data-i-msg-auto="${e.id}">${I.deshacer}Texto automático</button>` : '<span class="muted small">Texto automático: cámbialo si quieres.</span>'}
              <span><button class="btn chico" data-i-com="docx:${e.id}"><span class="ext doc">W</span>Word</button><button class="btn chico" data-i-com="pdf:${e.id}"><span class="ext pdf">PDF</span>PDF</button></span></div></div></div>`;
        }).join('')}</div>` : ''}`;
    };
    const m = ctx.modal(`
      <div class="modal-cab"><h2>${nueva ? (inc.tipo === 'positiva' ? 'Reconocer conducta positiva' : 'Registrar incidencia') : 'Incidencia'}</h2><button class="btn fantasma icono" data-cerrar>${I.x}</button></div>
      <div class="modal-cuerpo form inc-form" id="inc-form">${cuerpo()}</div>
      <div class="modal-pie">
        ${nueva ? '' : `<button class="btn peligro izq" data-i-borrar>${I.basura}Eliminar</button>`}
        <span class="izq small muted" id="inc-pend"></span>
        <button class="btn" data-i-acta="docx"><span class="ext doc">W</span>Acta</button><button class="btn" data-i-acta="pdf"><span class="ext pdf">PDF</span>Acta</button>
        <button class="btn" data-cerrar>Cancelar</button><button class="btn pri" data-i-ok>${I.check}Guardar</button></div>`, { clase: 'ancho inc-modal', fijo: true });
    const form = m.el.querySelector('#inc-form');
    const pend = () => { const p = INC.pendientes(inc); m.el.querySelector('#inc-pend').textContent = p.length ? 'Falta: ' + p.join(', ') : ''; };
    const repintar = () => { const y = form.scrollTop; form.innerHTML = cuerpo(); form.scrollTop = y; ctx.ajustarAlturas(form); pend(); };
    ctx.ajustarAlturas(form);
    pend();
    const setCampo = (ruta, v) => {
      if (ruta === 'familia.fecha') inc.familia.fecha = v;
      else if (ruta === 'familia.medio') inc.familia.medio = v;
      else inc[ruta] = v;
    };
    form.addEventListener('input', (e) => {
      const el = e.target;
      if (el.matches('[data-i]') && el.tagName !== 'SELECT') {
        setCampo(el.dataset.i, el.value);
        if (el.tagName === 'TEXTAREA') ctx.ajustarAltura(el);
        // Los comunicados automáticos usan la medida y la falta
        if (['medidaTxt', 'faltaTxt', 'fecha'].includes(el.dataset.i)) form.querySelectorAll('[data-i-msg]').forEach((ta) => { if (typeof inc.manual['msg_' + ta.dataset.iMsg] !== 'string') { const es = a.estudiantes.find((x) => x.id === ta.dataset.iMsg); ta.value = INC.mensaje(inc, es, a); } });
        pend();
      }
      if (el.matches('[data-i-msg]')) { inc.manual['msg_' + el.dataset.iMsg] = el.value.slice(0, 3000); el.closest('.txt-auto').classList.add('manual'); ctx.ajustarAltura(el); }
      if (el.matches('[data-i-buscar]')) {
        const q = el.value.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        form.querySelectorAll('[data-i-est]').forEach((b) => { b.style.display = !q || b.textContent.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(q) ? '' : 'none'; });
      }
    });
    form.addEventListener('change', (e) => {
      const el = e.target;
      if (el.matches('select[data-i]')) { setCampo(el.dataset.i, el.value); repintar(); }
      if (el.matches('input[type="date"][data-i]')) pend();
    });
    m.el.addEventListener('click', async (e) => {
      const t = e.target;
      const tp = t.closest('[data-i-tipo] [data-v]');
      if (tp) { inc.tipo = tp.dataset.v; inc.falta = ''; inc.faltaTxt = ''; if (inc.tipo !== 'leve') inc.medidas = []; return repintar(); }
      const es = t.closest('[data-i-est]');
      if (es) {
        const id = es.dataset.iEst;
        inc.est = inc.est.includes(id) ? inc.est.filter((x) => x !== id) : [...inc.est, id];
        const q = form.querySelector('[data-i-buscar]')?.value || '';
        repintar();
        const b = form.querySelector('[data-i-buscar]');
        if (b && q) { b.value = q; b.dispatchEvent(new Event('input', { bubbles: true })); }
        return;
      }
      const md = t.closest('[data-i-medida]');
      if (md) { const id = md.dataset.iMedida; inc.medidas = inc.medidas.includes(id) ? inc.medidas.filter((x) => x !== id) : [...inc.medidas, id]; return repintar(); }
      const ma = t.closest('[data-i-msg-auto]');
      if (ma) { delete inc.manual['msg_' + ma.dataset.iMsgAuto]; return repintar(); }
      const com = t.closest('[data-i-com]');
      if (com) {
        const [formato, id] = com.dataset.iCom.split(':');
        const est = a.estudiantes.find((x) => x.id === id);
        if (!est) return;
        guardarInc(false);
        return ctx.exportarModelos([INC.modeloComunicado(inc, est, a)], `${inc.tipo === 'positiva' ? 'Felicitación' : 'Comunicado'} - ${nombreLista(est).replace(/,/g, '')} - ${inc.fecha}`, 'Comunicado a la familia', formato, 'Comunicado guardado.');
      }
      const ac = t.closest('[data-i-acta]');
      if (ac) {
        if (!inc.est.length) return ctx.toast('Elige al menos un estudiante.');
        guardarInc(false);
        const n = inc.est.length === 1 ? nombreLista(a.estudiantes.find((x) => x.id === inc.est[0])).replace(/,/g, '') : `${inc.est.length} estudiantes`;
        return ctx.exportarModelos([INC.modeloActa(inc, a)], `Registro de incidencia - ${n} - ${inc.fecha}`, 'Registro de incidencia', ac.dataset.iActa, 'Acta guardada.');
      }
      if (t.closest('[data-i-ok]')) {
        if (!inc.est.length) return ctx.toast('Elige al menos un estudiante.');
        guardarInc(true);
        m.cerrar();
        pintar();
        const al = INC.alertas(a, a.incidencias).find((x) => x.est && inc.est.includes(x.est.id));
        ctx.toast(al ? `Guardado. Atención: ${nombreLista(al.est)} — ${al.texto}` : 'Incidencia guardada.', { duracion: al ? 10000 : 4000 });
        return;
      }
      if (t.closest('[data-i-borrar]')) {
        if (!(await ctx.confirmar('¿Eliminar esta incidencia?', 'Se borrará del registro del aula.', 'Eliminar', true))) return;
        a.incidencias = a.incidencias.filter((x) => x.id !== inc.id);
        ctx.guardar();
        m.cerrar();
        pintar();
      }
    });
    function guardarInc(final) {
      const limpia = INC.normalizar(inc, a.estudiantes.map((e) => e.id));
      const i = a.incidencias.findIndex((x) => x.id === inc.id);
      if (i >= 0) a.incidencias[i] = limpia; else a.incidencias.push(limpia);
      ctx.guardar();
      if (!final) pintar();
    }
  }

  pintar();
}
