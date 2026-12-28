// Pantalla: Calendario del año escolar 2027
import * as CAL from './calendario.js';
import { modeloHTML, MODELO_CSS } from './modelo.js';

export function vistaCalendario(cont, ctx) {
  const { S, esc, I } = ctx;
  const a = S.aula;
  a.calendario = CAL.normalizarConfig(a.calendario);
  const cfg = a.calendario;

  const pintar = () => {
    const r = CAL.resumen(cfg);
    const fer = CAL.feriados(cfg);
    const bl = CAL.bloques(cfg);
    const cifra = (n, t, alerta = false, ok = false) => `<div class="cifra ${alerta ? 'alerta' : ''} ${ok ? 'ok' : ''}"><b>${n}</b><span>${t}</span></div>`;
    const min = (v) => `min="${v}"`;
    cont.innerHTML = `<div class="pagina ancha">
      <div class="cab"><div><h1>Calendario del año escolar ${CAL.ANIO}</h1>
        <p>Calendarización según la R.M. N.° 751-2026-MINEDU (num. 5.3): elige bimestres o trimestres y agrega las fechas de tu región y de tu I.E. El programa cuenta los días lectivos por ti.</p></div>
        <div class="fila-btns"><button class="btn" data-cal-exp="docx"><span class="ext doc">W</span>Word</button><button class="btn pri" data-cal-exp="pdf"><span class="ext pdf">PDF</span>Descargar PDF</button></div></div>
      <div class="res-cifras">
        ${cifra(r.lectivos, `días lectivos (mínimo ${CAL.MIN_LECTIVOS})`, r.lectivos < CAL.MIN_LECTIVOS, r.lectivos >= CAL.MIN_LECTIVOS)}
        ${cifra(r.gestion, `días de gestión (mínimo ${CAL.MIN_GESTION})`, r.gestion < CAL.MIN_GESTION, r.gestion >= CAL.MIN_GESTION)}
        ${cifra(r.semLect, 'semanas lectivas')}
        ${cifra(r.semGest, 'semanas de gestión')}
        ${cifra(r.feriadosLectivos, 'feriados en días de clase')}
      </div>
      ${r.faltan ? `<div class="aviso-cal">${I.alerta}<span>Con las fechas sin clases que agregaste faltan <b>${r.faltan} día${r.faltan === 1 ? '' : 's'} lectivo${r.faltan === 1 ? '' : 's'}</b>. La norma permite recuperarlos usando los fines de semana, previo acuerdo con los docentes y los padres de familia.</span></div>` : ''}
      <div class="cal-marco">
        <aside class="cal-panel">
          <section class="tarjeta pad">
            <h2>Periodos de evaluación</h2>
            <div class="seg" data-cal-per>${[['bimestre', 'Bimestres'], ['trimestre', 'Trimestres']].map(([v, l]) => `<button class="${cfg.periodos === v ? 'on' : ''}" data-v="${v}">${l}</button>`).join('')}</div>
            <table class="cal-tabla"><thead><tr><th>Periodo</th><th>Inicio</th><th>Término</th><th title="Semanas lectivas">Sem.</th><th title="Días lectivos">Días</th></tr></thead><tbody>
            ${r.periodos.map((p, i) => `<tr><td><b>${esc(p.corto)}</b></td><td>${CAL.fechaCorta(p.ini)}</td>
              <td>${i < r.periodos.length - 1 ? `<input type="date" class="input mini" data-cal-corte="${i}" value="${p.fin}" ${min(`${CAL.ANIO}-03-08`)} max="${CAL.ANIO}-12-17">` : CAL.fechaCorta(p.fin)}</td>
              <td>${p.semanas}</td><td>${p.dias}</td></tr>`).join('')}
            </tbody></table>
            <p class="muted small">${cfg.cortes.length ? '<button class="btn chico fantasma" data-cal-reset-cortes>' + I.deshacer + 'Volver a las fechas sugeridas</button>' : 'Fechas sugeridas: cada bloque lectivo se divide en partes iguales. Cámbialas si tu I.E. acordó otras.'}</p>
          </section>
          <section class="tarjeta pad">
            <h2>Fechas de tu región y de tu I.E.</h2>
            <p class="muted small" style="margin-top:0">Feriados regionales, fiesta patronal, aniversario de la I.E., día del logro… Marca si ese día hay o no clases.</p>
            <div class="cal-propios">${cfg.propios.length ? [...cfg.propios].sort((x, y) => (x.f < y.f ? -1 : 1)).map((p) => `
              <div class="cal-propio"><span class="f">${CAL.fechaCorta(p.f)}</span><span class="t">${esc(p.t || 'Fecha de la I.E.')}</span>
                <span class="etq ${p.sinClases ? 'sin' : ''}">${p.sinClases ? 'Sin clases' : 'Con clases'}</span>
                <button class="btn chico fantasma icono" data-cal-quitar="${esc(p.id)}" title="Quitar">${I.basura}</button></div>`).join('') : '<p class="muted small">Aún no agregaste fechas.</p>'}</div>
            <div class="cal-nuevo">
              <input type="date" class="input" id="cal-f" ${min(`${CAL.ANIO}-03-01`)} max="${CAL.ANIO}-12-31">
              <input class="input" id="cal-t" maxlength="120" placeholder="Ej.: Fiesta patronal de San Juan">
              <div class="seg chico" id="cal-sin"><button class="on" data-v="1">Sin clases</button><button data-v="0">Con clases</button></div>
              <button class="btn sec" data-cal-agregar>${I.mas}Agregar</button>
            </div>
          </section>
          <section class="tarjeta pad">
            <h2>Feriados nacionales ${CAL.ANIO}</h2>
            <p class="muted small" style="margin-top:0">Son los 16 feriados de la ley vigente. Si se aprueba trasladar alguno a otro día, cambia aquí su fecha.</p>
            <div class="cal-feriados">${fer.filter((f) => f.f >= `${CAL.ANIO}-03-01` || f.movido).map((f) => `
              <label class="cal-fer ${f.movido ? 'movido' : ''}"><input type="date" class="input mini" data-cal-mover="${f.id}" value="${f.f}" ${min(`${CAL.ANIO}-01-01`)} max="${CAL.ANIO}-12-31"><span>${esc(f.t)}${f.movido ? ` <small class="muted">(antes ${CAL.fechaCorta(f.original)})</small>` : ''}</span></label>`).join('')}</div>
            ${Object.keys(cfg.mover).length ? `<button class="btn chico fantasma" data-cal-reset-mover>${I.deshacer}Volver a las fechas de la ley</button>` : ''}
          </section>
          <details class="tarjeta pad cal-dre" ${Object.keys(cfg.bloques).length ? 'open' : ''}>
            <summary><b>Ajustes de tu DRE</b> <span class="muted small">(solo si tu región cambió las fechas)</span></summary>
            <p class="muted small">Las DRE pueden adecuar las fechas de inicio y término sin cambiar el número de semanas (num. 5.3.1).</p>
            ${bl.map((b) => `<div class="cal-bloque"><span>${esc(b.nombre)}</span>
              <input type="date" class="input mini" data-cal-bl="${b.id}:ini" value="${b.ini}"><input type="date" class="input mini" data-cal-bl="${b.id}:fin" value="${b.fin}"></div>`).join('')}
            ${Object.keys(cfg.bloques).length ? `<button class="btn chico fantasma" data-cal-reset-bl>${I.deshacer}Volver a las fechas de la norma</button>` : ''}
          </details>
          <section class="tarjeta pad">
            <label class="switch"><input type="checkbox" data-cal-op="civico" ${cfg.civico ? 'checked' : ''}>Incluir el calendario cívico (Anexo N.° 4)</label>
            <label class="switch" style="margin-top:10px"><input type="checkbox" data-cal-op="frecuentes" ${cfg.frecuentes ? 'checked' : ''}>Incluir fechas que suelen celebrar las II.EE. (Día de la Madre, del Maestro…)</label>
          </section>
        </aside>
        <div class="papel-marco cal-papel"><div class="papel-doc"><style>${MODELO_CSS}</style>${modeloHTML(CAL.modeloCalendario(a))}</div></div>
      </div>
    </div>`;
  };

  const cambio = () => { ctx.guardar(); const y = cont.scrollTop; pintar(); cont.scrollTop = y; };

  cont.onclick = (e) => {
    const t = e.target;
    const per = t.closest('[data-cal-per] [data-v]');
    if (per) { cfg.periodos = per.dataset.v; cfg.cortes = []; return cambio(); }
    if (t.closest('[data-cal-reset-cortes]')) { cfg.cortes = []; return cambio(); }
    if (t.closest('[data-cal-reset-mover]')) { cfg.mover = {}; return cambio(); }
    if (t.closest('[data-cal-reset-bl]')) { cfg.bloques = {}; cfg.cortes = []; return cambio(); }
    const sin = t.closest('#cal-sin [data-v]');
    if (sin) { cont.querySelectorAll('#cal-sin button').forEach((b) => b.classList.toggle('on', b === sin)); return; }
    const q = t.closest('[data-cal-quitar]');
    if (q) { cfg.propios = cfg.propios.filter((p) => p.id !== q.dataset.calQuitar); return cambio(); }
    if (t.closest('[data-cal-agregar]')) {
      const f = cont.querySelector('#cal-f').value;
      const tx = cont.querySelector('#cal-t').value.trim();
      if (!CAL.esFecha(f) || !f.startsWith(String(CAL.ANIO))) return ctx.toast(`Elige una fecha de ${CAL.ANIO}.`);
      const sinClases = cont.querySelector('#cal-sin .on')?.dataset.v === '1';
      cfg.propios.push({ id: Math.random().toString(36).slice(2, 9), f, t: tx.slice(0, 120), sinClases });
      return cambio();
    }
    const x = t.closest('[data-cal-exp]');
    if (x) exportar(x.dataset.calExp);
  };
  cont.onchange = (e) => {
    const t = e.target;
    if (t.matches('[data-cal-corte]')) {
      const ps = CAL.periodos(cfg);
      const cortes = ps.slice(0, -1).map((p) => p.fin);
      cortes[Number(t.dataset.calCorte)] = t.value;
      const antes = JSON.stringify(cfg.cortes);
      cfg.cortes = cortes.filter(CAL.esFecha);
      const prueba = CAL.periodos(cfg);
      if (cfg.cortes.length !== ps.length - 1 || !prueba[0]?.porCorte) {
        cfg.cortes = JSON.parse(antes);
        ctx.toast('Esa fecha no deja semanas para el periodo siguiente. Elige otra.');
      }
      return cambio();
    }
    if (t.matches('[data-cal-mover]')) {
      const id = t.dataset.calMover;
      const orig = CAL.FERIADOS.find((f) => f.id === id)?.f;
      if (CAL.esFecha(t.value) && t.value !== orig) cfg.mover[id] = t.value; else delete cfg.mover[id];
      return cambio();
    }
    if (t.matches('[data-cal-bl]')) {
      const [id, lado] = t.dataset.calBl.split(':');
      const base = CAL.bloques(cfg).find((b) => b.id === id);
      const nuevo = { ini: base.ini, fin: base.fin, [lado]: t.value };
      if (!CAL.esFecha(nuevo.ini) || !CAL.esFecha(nuevo.fin) || nuevo.ini > nuevo.fin) { ctx.toast('La fecha de inicio debe ser anterior a la de término.'); return cambio(); }
      const orig = CAL.BLOQUES.find((b) => b.id === id);
      if (nuevo.ini === orig.ini && nuevo.fin === orig.fin) delete cfg.bloques[id]; else cfg.bloques[id] = nuevo;
      cfg.cortes = [];
      return cambio();
    }
    if (t.matches('[data-cal-op]')) { cfg[t.dataset.calOp] = t.checked; return cambio(); }
  };

  async function exportar(formato) {
    await ctx.guardarYa();
    ctx.exportarModelos([CAL.modeloCalendario(a)], `Calendarización ${CAL.ANIO} - ${ctx.tituloArchivo(a)}`, 'Calendarización del año escolar', formato, 'Calendario guardado.');
  }

  pintar();
}
