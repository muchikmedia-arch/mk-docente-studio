// Pantallas: Registro de notas, Conducta y asistencia, Informe de progreso
import * as RG from './registro.js';
import * as C from './curriculo.js';
import { nombreLista, areasDeAula } from './generator.js';
import { modeloHTML, MODELO_CSS } from './modelo.js';

// Estado de estas pantallas (sobrevive al cambiar de pestaña)
const V = { pid: null, area: null, est: null };

function periodoActual(aula) {
  const ps = RG.periodos(aula);
  if (V.pid !== RG.ANUAL && !ps.some((p) => p.id === V.pid)) {
    const hoy = new Date().toISOString().slice(0, 10);
    V.pid = (ps.find((p) => hoy >= p.ini && hoy <= p.fin) || ps.filter((p) => p.fin < hoy).pop() || ps[0])?.id || 'P1';
  }
  return V.pid;
}
function segPeriodos(aula, esc) {
  const ps = RG.periodos(aula);
  return `<div class="seg" data-reg-p>${ps.map((p) => `<button class="${V.pid === p.id ? 'on' : ''}" data-v="${p.id}" title="${esc(p.nombre)}: ${p.ini.slice(8)}/${p.ini.slice(5, 7)} al ${p.fin.slice(8)}/${p.fin.slice(5, 7)}">${esc(p.corto)} ${p.tipo === 'trimestre' ? 'trim.' : 'bim.'}</button>`).join('')}<button class="${V.pid === RG.ANUAL ? 'on' : ''}" data-v="${RG.ANUAL}">Final del año</button></div>`;
}
const claseNota = (v, esc) => {
  if (v === '' || v == null) return '';
  const b = RG.banda(v, esc);
  return { alto: 'n-alto', logrado: 'n-ok', proceso: 'n-proc', inicio: 'n-baja' }[b] || '';
};
const ops = (v) => ['', 'AD', 'A', 'B', 'C'].map((o) => `<option value="${o}" ${v === o ? 'selected' : ''}>${o || '–'}</option>`).join('');

// Mover el foco con Enter y las flechas; pegar columnas desde Excel
function navegacion(tabla, alPegar) {
  tabla.addEventListener('keydown', (e) => {
    const el = e.target.closest('[data-col]');
    if (!el || !['Enter', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    if (el.tagName === 'TEXTAREA' && e.key !== 'Enter') return;
    if (el.tagName === 'TEXTAREA' && e.key === 'Enter' && !e.ctrlKey) return;
    if (el.tagName === 'SELECT' && e.key !== 'Enter') return;
    e.preventDefault();
    const col = el.dataset.col;
    const filas = [...tabla.querySelectorAll(`[data-col="${CSS.escape(col)}"]`)];
    const i = filas.indexOf(el) + (e.key === 'ArrowUp' ? -1 : 1);
    if (filas[i]) { filas[i].focus(); filas[i].select?.(); }
  });
  if (alPegar) tabla.addEventListener('paste', (e) => {
    const el = e.target.closest('input[data-col]');
    const texto = e.clipboardData?.getData('text') || '';
    if (!el || !/[\n\t]/.test(texto.trim())) return;
    e.preventDefault();
    const filas = texto.replace(/\r/g, '').replace(/\n$/, '').split('\n').map((f) => f.split('\t'));
    alPegar(el, filas);
  });
}

// =====================================================================
// Notas
// =====================================================================
export function vistaNotas(cont, ctx) {
  const { S, esc, I } = ctx;
  const a = S.aula;
  const escala = RG.escala(a);
  const areas = areasDeAula(a);
  periodoActual(a);
  if (!areas.includes(V.area)) V.area = areas[0];

  const pintar = () => {
    const anual = V.pid === RG.ANUAL;
    const ps = RG.periodos(a);
    const evs = anual ? [] : RG.evals(a, V.pid, V.area, false);
    const total = a.estudiantes.length;
    const chips = areas.map((ar) => {
      const n = a.estudiantes.filter((e) => RG.notaPeriodo(e, a, V.pid, ar)).length;
      return `<button class="chip-sel ${ar === V.area ? 'on' : ''}" data-reg-area="${ar}">${esc(C.AREAS[ar]?.nombre || ar)}<span class="cnt ${n === total ? 'ok' : ''}">${n}/${total}</span></button>`;
    }).join('');
    const filas = a.estudiantes.map((e, i) => {
      const ra = RG.regArea(e, V.pid, V.area, false);
      let celdas = '';
      if (anual) {
        celdas = ps.map((p) => { const n = RG.notaPeriodo(e, a, p.id, V.area); return `<td class="c"><span class="nota-fija ${claseNota(n, escala)}">${esc(n || '–')}</span></td>`; }).join('');
        const prom = RG.promedioFinal(e, a, V.area);
        const fin = ra && RG.valido(ra.f, escala) ? ra.f : '';
        celdas += `<td class="c prom" data-prom>${esc(prom || '–')}</td>`;
        celdas += `<td class="c">${escala === 'literal'
          ? `<select class="cel nota ${claseNota(fin || prom, escala)}" data-col="fin" data-est="${e.id}" data-fin>${ops(fin)}</select>`
          : `<input class="cel nota ${claseNota(fin || prom, escala)} ${fin ? 'manual' : ''}" data-col="fin" data-est="${e.id}" data-fin value="${esc(fin)}" placeholder="${esc(prom)}" inputmode="decimal" maxlength="4">`}</td>`;
      } else {
        celdas = evs.map((ev) => {
          const v = ra ? RG.valido(ra.e[ev.id], escala) || '' : '';
          return `<td class="c">${escala === 'literal'
            ? `<select class="cel nota ${claseNota(v, escala)}" data-col="${ev.id}" data-est="${e.id}" data-ev="${ev.id}">${ops(v)}</select>`
            : `<input class="cel nota ${claseNota(v, escala)}" data-col="${ev.id}" data-est="${e.id}" data-ev="${ev.id}" value="${esc(v)}" inputmode="decimal" maxlength="4">`}</td>`;
        }).join('');
        const prom = RG.promedioPeriodo(e, a, V.pid, V.area);
        const fin = ra && RG.valido(ra.f, escala) ? ra.f : '';
        celdas += `<td class="c prom" data-prom>${esc(prom || '–')}</td>`;
        celdas += `<td class="c">${escala === 'literal'
          ? `<select class="cel nota ${claseNota(fin || prom, escala)}" data-col="fin" data-est="${e.id}" data-fin>${ops(fin)}</select>`
          : `<input class="cel nota ${claseNota(fin || prom, escala)} ${fin ? 'manual' : ''}" data-col="fin" data-est="${e.id}" data-fin value="${esc(fin)}" placeholder="${esc(prom)}" inputmode="decimal" maxlength="4">`}</td>`;
      }
      return `<tr data-fila="${e.id}"><td class="fijo num-fila">${i + 1}</td><td class="fijo2 nombre">${esc(nombreLista(e))}</td>${celdas}</tr>`;
    }).join('');
    const cabEvs = anual
      ? ps.map((p) => `<th title="${esc(p.nombre)}">${esc(p.corto)}</th>`).join('')
      : evs.map((ev) => `<th class="ev-cab"><input class="ev-nom" data-ev-nom="${ev.id}" value="${esc(ev.nombre)}" maxlength="24" title="Nombre de la evaluación">${evs.length > 1 ? `<button class="ev-del" data-ev-del="${ev.id}" title="Quitar esta evaluación">${I.x}</button>` : ''}</th>`).join('');
    cont.innerHTML = `<div class="pagina ancha">
      <div class="cab"><div><h1>Registro de notas</h1>
        <p>${escala === 'literal'
    ? 'En Inicial y 1.er grado se registran niveles de logro (AD, A, B, C). El nivel sugerido se calcula con tus evaluaciones; puedes cambiarlo.'
    : 'Desde el 2.° grado las notas van de 0 a 20 (R.M. N.° 751-2026-MINEDU, num. 5.1.2). El promedio se calcula solo y puedes cambiar la nota del periodo.'}</p></div>
        <div class="fila-btns">
          <span class="muted small">Registro auxiliar:</span><button class="btn chico" data-reg-exp="aux-docx"><span class="ext doc">W</span>Word</button><button class="btn chico" data-reg-exp="aux-pdf"><span class="ext pdf">PDF</span>PDF</button>
          <span class="muted small" style="margin-left:8px">Consolidado:</span><button class="btn chico" data-reg-exp="con-docx"><span class="ext doc">W</span>Word</button><button class="btn chico" data-reg-exp="con-pdf"><span class="ext pdf">PDF</span>PDF</button>
        </div></div>
      ${ctx.avisoAnio()}
      <div class="tarjeta reg-barra">
        ${segPeriodos(a, esc)}
        ${anual ? '<span class="muted small">El promedio final es el promedio de los periodos. Puedes cambiar la nota final.</span>' : `<button class="btn chico sec" data-ev-add ${evs.length >= RG.MAX_EVAL ? 'disabled' : ''}>${I.mas}Evaluación</button>`}
      </div>
      <div class="chips-sel reg-areas">${chips}</div>
      <div class="grilla-marco reg-marco"><table class="grilla reg-grilla" id="reg-tabla">
        <thead><tr class="c"><th class="fijo">N.°</th><th class="fijo2">Estudiante</th>${cabEvs}<th>${escala === 'literal' ? 'Sugerido' : 'Promedio'}</th><th>${anual ? 'Nota final' : 'Nota del periodo'}</th></tr></thead>
        <tbody>${filas}</tbody></table></div>
      <p class="muted small">${escala === 'literal' ? 'Elige el nivel de cada evaluación.' : 'Escribe la nota y pulsa Enter para bajar al siguiente estudiante. También puedes copiar una columna de notas desde Excel y pegarla aquí.'} En rojo: ${escala === 'literal' ? 'nivel C' : 'notas menores a 11'}.</p>
    </div>`;
    const tabla = cont.querySelector('#reg-tabla');
    navegacion(tabla, escala === 'literal' ? null : pegar);
  };

  const guardarCelda = (el) => {
    const est = a.estudiantes.find((x) => x.id === el.dataset.est);
    if (!est) return;
    const v = RG.valido(el.value, escala);
    if (v === null) { el.classList.add('mal'); return false; }
    el.classList.remove('mal');
    const ra = RG.regArea(est, V.pid, V.area);
    if (el.dataset.ev) { RG.evals(a, V.pid, V.area); ra.e[el.dataset.ev] = v; } else ra.f = v;
    // Actualizar promedio y nota de la fila
    const fila = el.closest('tr');
    const prom = V.pid === RG.ANUAL ? RG.promedioFinal(est, a, V.area) : RG.promedioPeriodo(est, a, V.pid, V.area);
    fila.querySelector('[data-prom]').textContent = prom || '–';
    const fin = fila.querySelector('[data-fin]');
    if (fin.tagName === 'INPUT') { fin.placeholder = prom; fin.classList.toggle('manual', !!fin.value.trim()); }
    fin.className = fin.className.replace(/\bn-\w+/g, '').trim() + ' ' + claseNota(RG.valido(fin.value, escala) || prom, escala);
    if (el !== fin) el.className = el.className.replace(/\bn-\w+/g, '').trim() + ' ' + claseNota(v, escala);
    ctx.guardar();
    return true;
  };
  function pegar(el, filas) {
    const inputs = [...cont.querySelectorAll('#reg-tabla tbody tr')].map((tr) => [...tr.querySelectorAll('input[data-col]')]);
    const r0 = inputs.findIndex((fila) => fila.includes(el));
    const c0 = inputs[r0].indexOf(el);
    let malos = 0;
    filas.forEach((f, i) => f.forEach((v, j) => {
      const dest = inputs[r0 + i]?.[c0 + j];
      if (!dest) return;
      dest.value = v.trim();
      if (guardarCelda(dest) === false) malos++;
    }));
    if (malos) ctx.toast(`${malos} valor${malos === 1 ? '' : 'es'} no se pegaron: las notas van de 0 a 20.`);
    pintarChips();
  }
  const pintarChips = () => {
    cont.querySelectorAll('[data-reg-area]').forEach((b) => {
      const n = a.estudiantes.filter((e) => RG.notaPeriodo(e, a, V.pid, b.dataset.regArea)).length;
      const c = b.querySelector('.cnt');
      c.textContent = `${n}/${a.estudiantes.length}`;
      c.classList.toggle('ok', n === a.estudiantes.length);
    });
  };

  cont.oninput = (e) => {
    const el = e.target;
    if (el.matches('input[data-est]')) { if (guardarCelda(el) !== false) pintarChips(); }
    if (el.matches('[data-ev-nom]')) {
      const ev = RG.evals(a, V.pid, V.area).find((x) => x.id === el.dataset.evNom);
      if (ev) { ev.nombre = el.value.slice(0, 24); ctx.guardar(); }
    }
  };
  cont.onchange = (e) => {
    const el = e.target;
    if (el.matches('select[data-est]')) { guardarCelda(el); pintarChips(); }
    if (el.matches('input[data-est]') && el.classList.contains('mal')) ctx.toast(escala === 'literal' ? 'Usa AD, A, B o C.' : 'Las notas van de 0 a 20 (puedes usar un decimal, por ejemplo 14.5).');
  };
  cont.onclick = async (e) => {
    const t = e.target;
    const p = t.closest('[data-reg-p] [data-v]');
    if (p) { V.pid = p.dataset.v; return pintar(); }
    const ar = t.closest('[data-reg-area]');
    if (ar) { V.area = ar.dataset.regArea; return pintar(); }
    if (t.closest('[data-ev-add]')) {
      const l = RG.evals(a, V.pid, V.area);
      if (l.length >= RG.MAX_EVAL) return;
      let n = 1;
      while (l.some((x) => x.id === 'e' + n)) n++;
      l.push({ id: 'e' + n, nombre: `Ev. ${l.length + 1}` });
      ctx.guardar();
      pintar();
      const inp = cont.querySelector(`[data-ev-nom="e${n}"]`);
      if (inp) { inp.focus(); inp.select(); }
      return;
    }
    const del = t.closest('[data-ev-del]');
    if (del) {
      const id = del.dataset.evDel;
      const l = RG.evals(a, V.pid, V.area);
      const conNotas = a.estudiantes.some((x) => RG.regArea(x, V.pid, V.area, false)?.e?.[id]);
      if (conNotas && !(await ctx.confirmar('¿Quitar esta evaluación?', 'Se borrarán las notas de esa columna.', 'Quitar', true))) return;
      a.registro.evals[V.pid][V.area] = l.filter((x) => x.id !== id);
      for (const x of a.estudiantes) { const ra = RG.regArea(x, V.pid, V.area, false); if (ra) delete ra.e[id]; }
      ctx.guardar();
      return pintar();
    }
    const x = t.closest('[data-reg-exp]');
    if (x) {
      await ctx.guardarYa();
      const [tipo, formato] = x.dataset.regExp.split('-');
      const pidDoc = V.pid === RG.ANUAL ? RG.ANUAL : V.pid;
      if (tipo === 'aux') {
        if (pidDoc === RG.ANUAL) return ctx.toast('Elige un periodo para descargar su registro auxiliar.');
        const modelos = areas.map((ar) => RG.modeloRegistroArea(a, pidDoc, ar));
        return ctx.exportarModelos(modelos, `Registro auxiliar ${RG.nombrePeriodo(a, pidDoc)} - ${ctx.tituloArchivo(a)}`, 'Registro auxiliar', formato, 'Registro auxiliar guardado (una hoja por área).');
      }
      return ctx.exportarModelos([RG.modeloConsolidado(a, pidDoc)], `Consolidado ${RG.nombrePeriodo(a, pidDoc)} - ${ctx.tituloArchivo(a)}`, 'Consolidado de calificaciones', formato, 'Consolidado guardado.');
    }
  };
  pintar();
}

// =====================================================================
// Conducta y asistencia
// =====================================================================
export function vistaConducta(cont, ctx) {
  const { S, esc, I } = ctx;
  const a = S.aula;
  const escC = RG.escalaConducta(a);
  periodoActual(a);

  const pintar = () => {
    const anual = V.pid === RG.ANUAL;
    const inc = a.incidencias || [];
    const filas = a.estudiantes.map((e, i) => {
      const r = RG.regP(e, V.pid, false) || {};
      const cond = RG.valido(r.cond, escC) || '';
      const prom = anual ? RG.conducta(e, a, RG.ANUAL) : '';
      const valor = cond || prom;
      const manual = typeof r.condDesc === 'string';
      const desc = RG.descConducta(e, a, V.pid, inc);
      const as = RG.asistencia(e, a, V.pid);
      const celAs = (k) => (anual ? `<td class="c"><span class="nota-fija">${esc(as[k] || '–')}</span></td>` : `<td class="c"><input class="cel cant" data-col="${k}" data-est="${e.id}" data-as="${k}" value="${esc(as[k])}" inputmode="numeric" maxlength="3"></td>`);
      const baja = RG.conductaDesaprobada(valor, a);
      return `<tr data-fila="${e.id}"><td class="fijo num-fila">${i + 1}</td><td class="fijo2 nombre">${esc(nombreLista(e))}</td>
        <td class="c">${escC === 'literal'
    ? `<select class="cel nota ${claseNota(valor, 'literal')}" data-col="cond" data-est="${e.id}" data-cond>${ops(cond)}</select>`
    : `<input class="cel nota ${claseNota(valor, 'vigesimal')}" data-col="cond" data-est="${e.id}" data-cond value="${esc(cond)}" placeholder="${esc(prom)}" inputmode="numeric" maxlength="2">`}</td>
        <td class="desc-cel"><div class="txt-auto ${manual ? 'manual' : ''} ${baja && !desc.trim() ? 'falta' : ''}"><textarea class="input" rows="2" data-col="desc" data-est="${e.id}" data-desc placeholder="${baja ? 'Obligatoria: la nota es menor a 11' : 'Se escribe sola al poner la nota'}">${esc(desc)}</textarea>
          ${manual ? `<button class="btn chico fantasma" data-desc-auto="${e.id}">${I.deshacer}Texto automático</button>` : ''}</div></td>
        ${celAs('fj')}${celAs('fi')}${celAs('tj')}${celAs('ti')}</tr>`;
    }).join('');
    cont.innerHTML = `<div class="pagina ancha">
      <div class="cab"><div><h1>Conducta y asistencia</h1>
        <p>Nota de conducta de 0 a 20 en cada periodo y al final del año (num. 6.1.3). Si es menor a 11, la descripción del comportamiento es obligatoria (num. 6.1.4). La descripción se arma con la nota y con las incidencias que registraste; puedes cambiarla.</p></div></div>
      ${ctx.avisoAnio()}
      <div class="tarjeta reg-barra">${segPeriodos(a, esc)}
        ${anual ? '<span class="muted small">La nota final de conducta propone el promedio de los periodos; escribe otra si corresponde. La asistencia se suma sola.</span>' : ''}</div>
      <div class="grilla-marco reg-marco"><table class="grilla reg-grilla cond-grilla" id="reg-tabla">
        <thead><tr class="g"><th class="fijo" colspan="2"></th><th></th><th></th><th colspan="2">Inasistencias</th><th colspan="2">Tardanzas</th></tr>
        <tr class="c"><th class="fijo">N.°</th><th class="fijo2">Estudiante</th><th>Conducta</th><th>Descripción del comportamiento</th><th>Just.</th><th>Injust.</th><th>Just.</th><th>Injust.</th></tr></thead>
        <tbody>${filas}</tbody></table></div>
    </div>`;
    const tabla = cont.querySelector('#reg-tabla');
    navegacion(tabla, null);
    ctx.ajustarAlturas(tabla);
  };

  const est = (id) => a.estudiantes.find((x) => x.id === id);
  cont.oninput = (e) => {
    const el = e.target;
    if (el.matches('[data-cond]')) {
      const v = RG.valido(el.value, escC);
      if (v === null) { el.classList.add('mal'); return; }
      el.classList.remove('mal');
      const x = est(el.dataset.est);
      RG.regP(x, V.pid).cond = v;
      el.className = el.className.replace(/\bn-\w+/g, '').trim() + ' ' + claseNota(v || (V.pid === RG.ANUAL ? RG.conducta(x, a, RG.ANUAL) : ''), escC === 'literal' ? 'literal' : 'vigesimal');
      // Refrescar la descripción automática
      const r = RG.regP(x, V.pid);
      const ta = el.closest('tr').querySelector('[data-desc]');
      if (typeof r.condDesc !== 'string') { ta.value = RG.descConducta(x, a, V.pid, a.incidencias || []); ctx.ajustarAltura(ta); }
      ta.placeholder = RG.conductaDesaprobada(v, a) ? 'Obligatoria: la nota es menor a 11' : 'Se escribe sola al poner la nota';
      ctx.guardar();
    }
    if (el.matches('[data-desc]')) {
      const x = est(el.dataset.est);
      RG.regP(x, V.pid).condDesc = el.value.slice(0, 3000);
      el.closest('.txt-auto').classList.add('manual');
      ctx.ajustarAltura(el);
      ctx.guardar();
    }
    if (el.matches('[data-as]')) {
      const v = el.value.replace(/\D/g, '').slice(0, 3);
      if (v !== el.value) el.value = v;
      RG.regP(est(el.dataset.est), V.pid)[el.dataset.as] = v;
      ctx.guardar();
    }
  };
  cont.onchange = (e) => {
    const el = e.target;
    if (el.matches('select[data-cond]')) { RG.regP(est(el.dataset.est), V.pid).cond = el.value; ctx.guardar(); pintar(); }
    if (el.matches('input[data-cond]') && el.classList.contains('mal')) ctx.toast('La nota de conducta va de 0 a 20.');
  };
  cont.onclick = (e) => {
    const p = e.target.closest('[data-reg-p] [data-v]');
    if (p) { V.pid = p.dataset.v; return pintar(); }
    const au = e.target.closest('[data-desc-auto]');
    if (au) { const r = RG.regP(est(au.dataset.descAuto), V.pid); delete r.condDesc; ctx.guardar(); pintar(); }
  };
  pintar();
}

// =====================================================================
// Informe de progreso
// =====================================================================
export function vistaProgreso(cont, ctx) {
  const { S, esc, I } = ctx;
  const a = S.aula;
  const escala = RG.escala(a);
  periodoActual(a);
  if (!a.estudiantes.some((e) => e.id === V.est)) V.est = a.estudiantes[0]?.id;

  const listaHTML = () => a.estudiantes.map((e) => {
    const f = RG.falta(e, a, V.pid);
    return `<button data-prog-est="${e.id}" class="${e.id === V.est ? 'on' : ''}" title="${f.length ? 'Falta: ' + esc(f.join(', ')) : 'Completo'}"><span class="nm">${esc(nombreLista(e))}</span><span class="estado ${f.length ? 'falta' : ''}"></span></button>`;
  }).join('');

  const formHTML = (e) => {
    const areas = areasDeAula(a);
    const filas = areas.map((ar) => {
      const n = RG.notaPeriodo(e, a, V.pid, ar);
      const r = e.registro?.[V.pid]?.n?.[ar];
      const manual = typeof r?.rec === 'string';
      const txt = RG.recomendacion(e, a, V.pid, ar);
      return `<tr><td><b>${esc(C.AREAS[ar]?.nombre || ar)}</b></td><td class="c"><span class="nota-fija grande ${claseNota(n, escala)}">${esc(n || '–')}</span></td>
        <td><div class="txt-auto ${manual ? 'manual' : ''}"><textarea class="input" rows="2" data-rec="${ar}" placeholder="${n ? '' : 'Primero registra la nota en «Notas»'}">${esc(txt)}</textarea>
        <div class="txt-auto-acc">${manual ? `<span class="muted small">Escrito a mano.</span><button class="btn chico fantasma" data-rec-auto="${ar}">${I.deshacer}Volver al texto automático</button>`
    : `<span class="muted small"></span>${txt ? `<button class="btn chico fantasma" data-rec-otra="${ar}">${I.otra}Otra redacción</button>` : ''}`}</div></div></td></tr>`;
    }).join('');
    const cv = RG.conducta(e, a, V.pid);
    const rP = e.registro?.[V.pid];
    const manualC = typeof rP?.condDesc === 'string';
    const as = RG.asistencia(e, a, V.pid);
    const f = RG.falta(e, a, V.pid);
    return `<div class="tarjeta inf-barra">
        <div class="inf-nombre"><b>${esc(nombreLista(e))}</b><span class="small ${f.length ? 'falta-txt' : 'ok-txt'}">${f.length ? 'Falta: ' + esc(f.join(', ')) : 'Listo para descargar'}</span></div>
        <span style="flex:1"></span>
        <button class="btn" data-prog-ver>${I.ojo}Vista previa</button>
        <button class="btn" data-prog-exp="docx-uno"><span class="ext doc">W</span>Word</button><button class="btn pri" data-prog-exp="pdf-uno"><span class="ext pdf">PDF</span>PDF</button></div>
      <section class="tarjeta pad inf-sec"><h2>Calificaciones y recomendaciones pedagógicas</h2>
        <p class="muted small" style="margin-top:-6px">Las recomendaciones se escriben según la nota y las competencias del área. Cámbialas si quieres.</p>
        <table class="comp-tabla prog-tabla"><thead><tr><th style="width:22%">Área</th><th style="width:90px">${escala === 'literal' ? 'Nivel' : 'Nota'}</th><th>Recomendaciones pedagógicas</th></tr></thead><tbody>${filas}</tbody></table></section>
      <section class="tarjeta pad inf-sec"><h2>Conducta</h2>
        <div class="prog-cond"><div><span class="lbl">Nota</span><span class="nota-fija grande ${claseNota(cv, RG.escalaConducta(a) === 'literal' ? 'literal' : 'vigesimal')}">${esc(cv || '–')}</span></div>
        <div class="txt-auto ${manualC ? 'manual' : ''}" style="flex:1"><textarea class="input" rows="3" data-prog-cond>${esc(RG.descConducta(e, a, V.pid, a.incidencias || []))}</textarea>
          <div class="txt-auto-acc">${manualC ? `<span class="muted small">Escrito a mano.</span><button class="btn chico fantasma" data-prog-cond-auto>${I.deshacer}Volver al texto automático</button>` : '<span class="muted small">Se arma con la nota y las incidencias del periodo.</span>'}</div></div></div>
        <p class="muted small">La nota de conducta y la asistencia se registran en «Conducta y asistencia».</p></section>
      <section class="tarjeta pad inf-sec"><h2>Asistencia</h2>
        <div class="prog-asis">${[['fj', 'Inasistencias justificadas'], ['fi', 'Inasistencias injustificadas'], ['tj', 'Tardanzas justificadas'], ['ti', 'Tardanzas injustificadas']].map(([k, l]) => `<div><b>${esc(as[k] || '–')}</b><span>${l}</span></div>`).join('')}</div></section>`;
  };

  const pintar = () => {
    const e = a.estudiantes.find((x) => x.id === V.est);
    cont.innerHTML = `<div class="pagina ancha">
      <div class="cab"><div><h1>Informe de progreso</h1>
        <p>Informe de Progreso de las Competencias del Estudiante (R.M. N.° 751-2026-MINEDU, num. 6.1.4): notas, recomendaciones pedagógicas, conducta y asistencia. El Minedu aún no publica un formato oficial; este sigue lo que pide la norma.</p></div></div>
      ${ctx.avisoAnio()}
      <div class="tarjeta reg-barra">${segPeriodos(a, esc)}</div>
      <div class="inf-marco">
        <aside class="tarjeta inf-lista">
          <div class="inf-lista-cab">Estudiantes</div>
          <div id="prog-lista">${listaHTML()}</div>
          <div class="inf-todos"><span class="muted small">Todos los informes (${a.estudiantes.length})</span>
            <div><button class="btn chico" data-prog-exp="docx-todos"><span class="ext doc">W</span>Word</button><button class="btn chico" data-prog-exp="pdf-todos"><span class="ext pdf">PDF</span>PDF</button></div></div>
        </aside>
        <section class="inf-form" id="prog-form">${e ? formHTML(e) : ''}</section>
      </div>
    </div>`;
    ctx.ajustarAlturas(cont);
  };
  const refrescarLista = () => { const l = cont.querySelector('#prog-lista'); if (l) l.innerHTML = listaHTML(); };
  const estSel = () => a.estudiantes.find((x) => x.id === V.est);

  cont.oninput = (ev) => {
    const el = ev.target;
    const e = estSel();
    if (!e) return;
    if (el.matches('[data-rec]')) {
      const ra = RG.regArea(e, V.pid, el.dataset.rec);
      ra.rec = el.value.slice(0, 3000);
      el.closest('.txt-auto').classList.add('manual');
      ctx.ajustarAltura(el);
      ctx.guardar();
    }
    if (el.matches('[data-prog-cond]')) {
      RG.regP(e, V.pid).condDesc = el.value.slice(0, 3000);
      el.closest('.txt-auto').classList.add('manual');
      ctx.ajustarAltura(el);
      ctx.guardar();
    }
  };
  cont.onclick = async (ev) => {
    const t = ev.target;
    const e = estSel();
    const p = t.closest('[data-reg-p] [data-v]');
    if (p) { V.pid = p.dataset.v; return pintar(); }
    const s = t.closest('[data-prog-est]');
    if (s) { V.est = s.dataset.progEst; return pintar(); }
    if (!e) return;
    const au = t.closest('[data-rec-auto]');
    if (au) { const ra = RG.regArea(e, V.pid, au.dataset.recAuto); delete ra.rec; ctx.guardar(); return pintar(); }
    const ot = t.closest('[data-rec-otra]');
    if (ot) { const ra = RG.regArea(e, V.pid, ot.dataset.recOtra); ra.v = (ra.v || 0) + 1; ctx.guardar(); return pintar(); }
    if (t.closest('[data-prog-cond-auto]')) { delete RG.regP(e, V.pid).condDesc; ctx.guardar(); return pintar(); }
    if (t.closest('[data-prog-ver]')) return verPrevia(e);
    const x = t.closest('[data-prog-exp]');
    if (x) return exportar(x.dataset.progExp);
  };

  function verPrevia(e) {
    const m = ctx.modal(`
      <div class="modal-cab"><h2>Vista previa · ${esc(nombreLista(e))}</h2><button class="btn fantasma icono" data-cerrar>${I.x}</button></div>
      <div class="modal-cuerpo vista-doc"><div class="papel-doc"><style>${MODELO_CSS}</style>${modeloHTML(RG.modeloProgreso(e, a, V.pid, a.incidencias || []))}</div></div>
      <div class="modal-pie"><span class="izq small muted">Así saldrá en PDF y en Word.</span>
        <button class="btn" data-x="docx-uno"><span class="ext doc">W</span>Word</button><button class="btn" data-x="pdf-uno"><span class="ext pdf">PDF</span>PDF</button><button class="btn pri" data-cerrar>Cerrar</button></div>`, { clase: 'ancho doc-modal' });
    m.el.addEventListener('click', (ev) => {
      const x = ev.target.closest('[data-x]');
      if (x) { m.cerrar(); exportar(x.dataset.x); }
    });
  }
  async function exportar(modo) {
    await ctx.guardarYa();
    const todos = modo.endsWith('-todos');
    const lista = todos ? a.estudiantes : [estSel()].filter(Boolean);
    if (!lista.length) return;
    const modelos = lista.map((e) => RG.modeloProgreso(e, a, V.pid, a.incidencias || []));
    const per = RG.nombrePeriodo(a, V.pid);
    const nombre = todos ? `Informes de progreso ${per} - ${ctx.tituloArchivo(a)}` : `Informe de progreso ${per} - ${nombreLista(lista[0]).replace(/,/g, '')}`;
    ctx.exportarModelos(modelos, nombre, 'Informe de progreso', modo.startsWith('pdf') ? 'pdf' : 'docx', todos ? `Se guardaron los ${lista.length} informes de progreso.` : 'Informe de progreso guardado.');
  }
  pintar();
}
