/* P.E.P · Plan Estratégico Personal */
(function () {
  'use strict';

  // ---------- Utilidades ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const pad = (n) => String(n).padStart(2, '0');
  const todayISO = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
  const parseISO = (s) => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, (m || 1) - 1, d || 1); };
  const daysBetween = (a, b) => Math.round((parseISO(b) - parseISO(a)) / 86400000);
  const MONTHS = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];
  const MONTHS_FULL = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const WEEKDAYS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const fmtDate = (s) => { if (!s) return ''; const d = parseISO(s); return `${d.getDate()} ${MONTHS[d.getMonth()].toLowerCase()} ${d.getFullYear()}`; };
  const fmtShort = (s) => { const d = parseISO(s); return { day: d.getDate(), mon: MONTHS[d.getMonth()] }; };
  const monthOf = (s) => parseISO(s).getMonth();
  const yearOf = (s) => Number(String(s).slice(0, 4));
  const byDateDesc = (k) => (a, b) => String(b[k]).localeCompare(String(a[k])) || ((b.orden || 0) - (a.orden || 0));

  // Iconos de línea (24x24, trazo)
  const ICONS = {
    resumen: '<rect x="3.5" y="3.5" width="7" height="8" rx="1.8"/><rect x="13.5" y="3.5" width="7" height="5" rx="1.8"/><rect x="13.5" y="11.5" width="7" height="9" rx="1.8"/><rect x="3.5" y="14.5" width="7" height="6" rx="1.8"/>',
    objetivos: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.8"/><circle cx="12" cy="12" r="1.2"/>',
    habitos: '<path d="M17 3.5l3.5 3.5-3.5 3.5"/><path d="M3.5 11.5V10a3 3 0 0 1 3-3h14"/><path d="M7 20.5L3.5 17 7 13.5"/><path d="M20.5 12.5V14a3 3 0 0 1-3 3h-14"/>',
    viajes: '<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17"/><path d="M12 3.5c2.3 2.4 3.5 5.2 3.5 8.5s-1.2 6.1-3.5 8.5c-2.3-2.4-3.5-5.2-3.5-8.5S9.7 5.9 12 3.5z"/>',
    oscuridad: '<path d="M19.5 14.6A7.8 7.8 0 1 1 9.4 4.5a6.2 6.2 0 0 0 10.1 10.1z"/>',
    luz: '<circle cx="12" cy="12" r="3.8"/><path d="M12 2.8v2M12 19.2v2M5.5 5.5l1.4 1.4M17.1 17.1l1.4 1.4M2.8 12h2M19.2 12h2M5.5 18.5l1.4-1.4M17.1 6.9l1.4-1.4"/>',
    espiritual: '<path d="M12 3.5l1.9 5.6 5.6 1.9-5.6 1.9L12 18.5l-1.9-5.6L4.5 11l5.6-1.9z"/><path d="M18.5 16.5l.7 2 2 .7-2 .7-.7 2-.7-2-2-.7 2-.7z"/>',
    fisica: '<path d="M3 12.5h4l2.5-6 5 12 2.5-6h4"/>',
    mental: '<path d="M9.5 18h5M10.5 21h3"/><path d="M12 3a6 6 0 0 0-3.6 10.8c.7.5 1.1 1.2 1.1 2V16h5v-.2c0-.8.4-1.5 1.1-2A6 6 0 0 0 12 3z"/>',
    borrachera: '<path d="M7.5 3.5h9l-.6 5.2a3.9 3.9 0 0 1-7.8 0z"/><path d="M12 12.6v7.9M8.5 20.5h7"/>',
    atracon: '<path d="M7 3.5v17M4.5 3.5v5a2.5 2.5 0 0 0 5 0v-5"/><path d="M17.5 20.5v-17c-2 0-3.5 2.2-3.5 5.5s1.5 4.5 3.5 4.5"/>',
    malo: '<path d="M14 14.6V5.5a2 2 0 0 0-4 0v9.1a4 4 0 1 0 4 0z"/><path d="M12 15v-4"/>',
    gluten: '<path d="M12 21V6"/><path d="M12 9.5c-2.2 0-3.6-1.3-3.6-3.5 2.2 0 3.6 1.3 3.6 3.5zM12 9.5c2.2 0 3.6-1.3 3.6-3.5-2.2 0-3.6 1.3-3.6 3.5zM12 13.5c-2.2 0-3.6-1.3-3.6-3.5 2.2 0 3.6 1.3 3.6 3.5zM12 13.5c2.2 0 3.6-1.3 3.6-3.5-2.2 0-3.6 1.3-3.6 3.5zM12 17.5c-2.2 0-3.6-1.3-3.6-3.5 2.2 0 3.6 1.3 3.6 3.5zM12 17.5c2.2 0 3.6-1.3 3.6-3.5-2.2 0-3.6 1.3-3.6 3.5zM12 6V3"/>',
    nohealthy: '<path d="M12 8c-1.6-1-5.6-1.1-6.8 2.4-1.3 3.6 1 9.4 4.3 9.9 1 .2 1.7-.4 2.5-.4s1.5.6 2.5.4c3.3-.5 5.6-6.3 4.3-9.9C17.6 6.9 13.6 7 12 8z"/><path d="M12 8c0-2 .9-3.6 2.8-4.4"/>',
    domicilio: '<path d="M5.5 8.5h13l-1 12h-11z"/><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5"/><path d="M9.5 13.5l2 2 3.5-3.5"/>',
    dar: '<path d="M12 20s-7.5-4.5-7.5-10.2A4.2 4.2 0 0 1 12 7.3a4.2 4.2 0 0 1 7.5 2.5C19.5 15.5 12 20 12 20z"/>',
    decision: '<path d="M13.5 2.8L5 13.5h6l-1 7.7 8.5-10.7h-6z"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    calendar: '<rect x="3.5" y="5" width="17" height="15.5" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    chart: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
    peso: '<path d="M5 6.5h14l1.5 13.5h-17z"/><path d="M9 10.5a3 3 0 0 1 6 0"/><path d="M12 10.5l1.4-1.6"/>',
    refresh: '<path d="M20 11.5A8 8 0 1 0 17.7 17"/><path d="M20.5 5v6.5H14"/>',
    analisis: '<path d="M3.5 19.5l5-6 4 3.5 7.5-9"/><path d="M15 8h5v5"/>',
    anual: '<path d="M5.5 3.5h9l4 4v13h-13z"/><path d="M14.5 3.5v4h4"/><path d="M8.5 12h7M8.5 15h7M8.5 18h4"/>',
  };
  const ic = (name, cls = 'ico') => `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name] || ''}</svg>`;
  const badge = (name, tone = '') => `<span class="ico-badge ${tone}">${ic(name)}</span>`;

  const AREAS = [
    { key: 'espiritual', label: 'Espiritual', icon: 'espiritual' },
    { key: 'fisica', label: 'Física', icon: 'fisica' },
    { key: 'mental', label: 'Mental', icon: 'mental' },
  ];
  const DARK = [
    { key: 'borrachera', label: 'Borracheras', one: 'Borrachera', icon: 'borrachera' },
    { key: 'atracon', label: 'Atracones', one: 'Atracón', icon: 'atracon' },
    { key: 'malo', label: 'Ponerme malo', one: 'Ponerme malo', icon: 'malo' },
    { key: 'gluten', label: 'Gluten', one: 'Gluten', icon: 'gluten' },
    { key: 'domicilio', label: 'Pedir a domicilio', one: 'Pedir a domicilio', icon: 'domicilio' },
  ];
  const TABS = [
    { key: 'resumen', label: 'Dashboard' },
    { key: 'objetivos', label: 'Objetivos' },
    { key: 'habitos', label: 'Hábitos' },
    { key: 'viajes', label: 'Viajes' },
    { key: 'oscuridad', label: 'Oscuridad/autodestrucción' },
    { key: 'peso', label: 'Peso' },
    { key: 'luz', label: 'Luces y sombras' },
    { key: 'analisis', label: 'Análisis' },
    { key: 'anual', label: 'Resumen del año' },
  ];
  const HABIT_COLS = [
    { key: 'conseguido', label: 'Conseguidos' },
    { key: 'proceso', label: 'En proceso' },
    { key: 'banquillo', label: 'Banquillo' },
  ];
  const DEFAULT_TAGS = ['Viaje', 'Familia', 'Amigos', 'Pareja', 'Deporte', 'Naturaleza', 'Música', 'Comida', 'Trabajo', 'Solo', 'Aventura', 'Mar', 'Montaña'];
  const HABIT_GOAL = 30;
  // Palabra del año: una sola palabra que resume todo el año (ejercicio de conceptualización).
  const PALABRAS_INICIALES = { 2026: 'ELEGERE' };
  const toPalabra = (v) => String(v || '').trim().split(/\s+/)[0].toLocaleUpperCase('es-ES');
  const isPalabra = (v) => /^[\p{L}\p{N}'’-]+$/u.test(String(v || ''));

  // ---------- Estado ----------
  let state = { version: 1, years: {} };
  let year = new Date().getFullYear();
  let tab = 'resumen';
  let habitFilter = 'proceso';
  let luzFilter = 'felicidad';
  let darkDetail = null; // tipo de Oscuridad abierto en vista detalle
  let loaded = false;

  function emptyYear() {
    const objetivos = {};
    AREAS.forEach((a) => { objetivos[a.key] = [{ text: '', done: false, date: '' }, { text: '', done: false, date: '' }]; });
    return { lema: '', palabraOk: true, retos: [], objetivos, habitos: [], viajes: [], oscuridad: [], felicidad: [], dar: [], decisiones: [], felizCuando: [], pesos: [], pesoObjetivo: '', resumenAnual: '' };
  }
  function Y() {
    if (!state.years[year]) state.years[year] = emptyYear();
    const y = state.years[year];
    const base = emptyYear();
    for (const k of Object.keys(base)) if (!y[k]) y[k] = base[k];
    if (y.reto) { if (y.reto.text && !y.retos.length) y.retos.push({ id: uid(), ...y.reto }); delete y.reto; }
    AREAS.forEach((a) => {
      if (!Array.isArray(y.objetivos[a.key])) y.objetivos[a.key] = base.objetivos[a.key];
      while (y.objetivos[a.key].length < 2) y.objetivos[a.key].push({ text: '', done: false, date: '' });
    });
    return y;
  }

  // ---------- API / guardado ----------
  const CACHE_KEY = 'pep-cache-v1';
  let saveTimer = null;
  let saving = false;
  let pending = false;

  async function api(path, opts = {}) {
    const res = await fetch(path, {
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      ...opts,
    });
    let body = null;
    try { body = await res.json(); } catch { /* vacío */ }
    if (res.status === 401) { showLogin(); throw new Error('No autorizado'); }
    if (!res.ok) throw new Error((body && body.error) || 'Error ' + res.status);
    return body;
  }

  function setSaveState(txt, err) {
    const el = $('#saveState');
    el.textContent = txt;
    el.classList.toggle('err', !!err);
    el.classList.toggle('busy', !err && /…/.test(txt));
  }

  function persistLocal() {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(state)); } catch { /* lleno */ }
  }

  function commit(rerender = true) {
    persistLocal();
    pending = true;
    setSaveState('Guardando…');
    clearTimeout(saveTimer);
    saveTimer = setTimeout(flush, 700);
    if (rerender) render();
  }

  async function flush() {
    if (!loaded || saving || !pending) return;
    saving = true;
    pending = false;
    try {
      await api('/api/data', { method: 'PUT', body: JSON.stringify({ data: state }) });
      setSaveState(pending ? 'Guardando…' : 'Guardado');
    } catch (e) {
      pending = true;
      setSaveState('Sin guardar', true);
      if (e.message !== 'No autorizado') toast('No se pudo guardar. Reintentaré.');
      setTimeout(flush, 5000);
    } finally {
      saving = false;
      if (pending) { clearTimeout(saveTimer); saveTimer = setTimeout(flush, 700); }
    }
  }
  window.addEventListener('online', () => flush());
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') flush(); });

  // Convierte el antiguo «lema» en la palabra del año (una sola vez por año).
  function migratePalabras() {
    let changed = false;
    for (const [yr, yd] of Object.entries(state.years || {})) {
      if (!yd || yd.palabraOk) continue;
      const fixed = PALABRAS_INICIALES[yr] || toPalabra(yd.lema);
      if (yd.lema !== fixed) yd.lema = fixed;
      yd.palabraOk = true; changed = true;
    }
    for (const [yr, w] of Object.entries(PALABRAS_INICIALES)) {
      if (!state.years[yr]) { state.years[yr] = emptyYear(); state.years[yr].lema = w; state.years[yr].palabraOk = true; changed = true; }
    }
    return changed;
  }

  async function loadData() {
    setSaveState('Cargando…');
    try {
      const { data } = await api('/api/data');
      if (pending) {
        // Hubo cambios sin conexión: conservarlos y subirlos
      } else if (data && data.years) {
        state = data;
      } else {
        // Primera vez: aprovechar copia local si existiera
        const cached = localStorage.getItem(CACHE_KEY);
        if (cached) { try { state = JSON.parse(cached); pending = true; } catch { /* nada */ } }
      }
      loaded = true;
      setSaveState('Guardado');
      if (migratePalabras()) pending = true;
      persistLocal();
      if (pending) flush();
    } catch (e) {
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) { try { state = JSON.parse(cached); } catch { /* nada */ } }
      if (e.message !== 'No autorizado') {
        setSaveState('Sin conexión', true);
        toast('Sin conexión: mostrando la última copia del móvil');
        setTimeout(() => { if (!loaded) loadData(); }, 8000);
      }
    }
    render();
  }

  // ---------- Login ----------
  function showLogin() {
    $('#app').classList.add('hidden');
    $('#login').classList.remove('hidden');
  }
  function showApp() {
    $('#login').classList.add('hidden');
    $('#app').classList.remove('hidden');
  }
  $('#loginForm').addEventListener('submit', async (ev) => {
    ev.preventDefault();
    const f = ev.target;
    const btn = $('button', f);
    $('#loginError').textContent = '';
    btn.disabled = true; btn.textContent = 'Entrando…';
    try {
      const res = await fetch('/api/login', {
        method: 'POST', credentials: 'same-origin', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: f.email.value, password: f.password.value }),
      });
      const body = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(body.error || 'No se pudo entrar');
      f.password.value = '';
      showApp();
      await loadData();
    } catch (e) {
      $('#loginError').textContent = e.message;
    } finally {
      btn.disabled = false; btn.textContent = 'Entrar';
    }
  });

  // ---------- Toast & sheet ----------
  let toastTimer;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.add('hidden'), 2600);
  }
  function openSheet(html, onMount) {
    $('#sheetBody').innerHTML = html;
    $('#sheetWrap').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
    if (onMount) onMount($('#sheetBody'));
  }
  function closeSheet() {
    $('#sheetWrap').classList.add('hidden');
    $('#sheetBody').innerHTML = '';
    document.body.style.overflow = '';
  }
  $('#sheetWrap').addEventListener('click', (e) => { if (e.target.hasAttribute('data-close')) closeSheet(); });

  // ---------- Navegación ----------
  $('#tabbar').innerHTML = TABS.map((t) => `<button data-tab="${t.key}" class="${t.key === tab ? 'active' : ''}">${ic(t.key)}<span>${t.label.replace('/', '/<wbr>')}</span></button>`).join('');
  const setSide = (open) => { document.body.classList.toggle('side-open', open); };
  $('#sideToggle').addEventListener('click', () => setSide(!document.body.classList.contains('side-open')));
  $('#sideBackdrop').addEventListener('click', () => setSide(false));
  $$('.side-foot button').forEach((b) => b.addEventListener('click', () => {
    setSide(false);
    const m = $(`#menu button[data-action="${b.dataset.action}"]`);
    if (m) m.click();
  }));
  $('#tabbar').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-tab]');
    if (!b) return;
    setSide(false);
    tab = b.dataset.tab;
    darkDetail = null;
    $$('#tabbar button').forEach((x) => x.classList.toggle('active', x === b));
    window.scrollTo(0, 0);
    render();
  });
  $('#yearPrev').addEventListener('click', () => { year--; render(); });
  $('#yearNext').addEventListener('click', () => { year++; render(); });

  $('#menuBtn').addEventListener('click', (e) => { e.stopPropagation(); $('#menu').classList.toggle('hidden'); });
  document.addEventListener('click', (e) => { if (!e.target.closest('#menu')) $('#menu').classList.add('hidden'); });
  $('#menu').addEventListener('click', async (e) => {
    const a = e.target.closest('button') && e.target.closest('button').dataset.action;
    if (!a) return;
    $('#menu').classList.add('hidden');
    if (a === 'logout') {
      await flush();
      await fetch('/api/logout', { method: 'POST', credentials: 'same-origin' });
      showLogin();
    } else if (a === 'export') {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url; link.download = `pep-copia-${todayISO()}.json`;
      document.body.appendChild(link); link.click(); link.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } else if (a === 'import') {
      $('#importFile').click();
    }
  });
  $('#importFile').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!data || !data.years) throw new Error('Formato no válido');
      if (!confirm('¿Sustituir todos los datos actuales por los de la copia?')) return;
      state = data;
      commit();
      toast('Copia restaurada');
    } catch (err) {
      toast('No se pudo importar: ' + err.message);
    } finally {
      e.target.value = '';
    }
  });

  // ---------- Componentes ----------
  function monthBars(counts, cls = '') {
    const max = Math.max(1, ...counts);
    return `<div class="months ${cls}">${counts.map((c, i) => `
      <div class="col ${year === new Date().getFullYear() && i === new Date().getMonth() ? 'now' : ''}"><span class="v">${c || ''}</span>
        <div class="bar ${c ? '' : 'zero'}" style="height:${c ? Math.max(8, (c / max) * 78) : 2}px"></div>
        <span class="m">${MONTHS[i].slice(0, 1)}</span></div>`).join('')}</div>`;
  }
  function countByMonth(list, key) {
    const c = Array(12).fill(0);
    list.forEach((x) => { if (x[key] && yearOf(x[key]) === year) c[monthOf(x[key])]++; });
    return c;
  }
  function heatmap(list, key, palette = 'l') {
    const map = {};
    list.forEach((x) => { if (x[key]) map[x[key]] = (map[x[key]] || 0) + 1; });
    let cols = '';
    for (let m = 0; m < 12; m++) {
      const dim = new Date(year, m + 1, 0).getDate();
      let cells = '';
      for (let d = 1; d <= 31; d++) {
        if (d > dim) { cells += '<i class="d x"></i>'; continue; }
        const n = map[`${year}-${pad(m + 1)}-${pad(d)}`] || 0;
        cells += `<i class="d ${n ? palette + Math.min(3, n) : ''}"></i>`;
      }
      cols += `<div class="mcol">${cells}</div>`;
    }
    return `<div class="heat">${cols}</div><div class="heat-labels">${MONTHS.map((m) => `<span>${m.slice(0, 1)}</span>`).join('')}</div>`;
  }
  function dateBox(s, soloMes) {
    const { day, mon } = fmtShort(s);
    if (soloMes) return `<div class="date"><b style="font-size:13px;padding-top:3px">${mon}</b><small>mes</small></div>`;
    return `<div class="date"><b>${day}</b><small>${mon}</small></div>`;
  }
  function yearList(list, key) {
    return list.filter((x) => x[key] && yearOf(x[key]) === year);
  }

  // ---------- Vistas ----------
  function render() {
    $('#yearLabel').textContent = year;
    const v = $('#view');
    const fns = { peso: viewPeso, analisis: viewAnalisis, anual: viewAnual, resumen: viewResumen, objetivos: viewObjetivos, habitos: viewHabitos, viajes: viewViajes, oscuridad: viewOscuridad, luz: viewLuz };
    v.innerHTML = fns[tab]();
    const after = { objetivos: bindObjetivos, habitos: bindHabitos, viajes: bindViajes, oscuridad: bindOscuridad, luz: bindLuz, peso: bindPeso, analisis: bindAnalisis, resumen: bindResumen, anual: bindAnual }[tab];
    if (after) after(v);
  }

  // ----- Resumen -----
  function ring(pct, color = 'var(--accent)') {
    const r = 32, c = 2 * Math.PI * r;
    return `<div class="ring"><svg viewBox="0 0 76 76"><circle cx="38" cy="38" r="${r}" fill="none" stroke="var(--surface-3)" stroke-width="7"/>
      <circle cx="38" cy="38" r="${r}" fill="none" stroke="${color}" stroke-width="7" stroke-linecap="round" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/></svg>
      <div class="lbl">${pct}%</div></div>`;
  }
  function viewResumen() {
    const y = Y();
    const now = new Date();
    const isCurrent = year === now.getFullYear();
    const start = new Date(year, 0, 1), end = new Date(year + 1, 0, 1);
    const timePct = isCurrent ? Math.round(((now - start) / (end - start)) * 100) : (year < now.getFullYear() ? 100 : 0);
    const goals = AREAS.flatMap((a) => y.objetivos[a.key]);
    const goalsSet = goals.filter((g) => g.text.trim()).length;
    const goalsDone = goals.filter((g) => g.done).length;
    const goalsTotal = Math.max(6, goals.filter((g) => g.text.trim()).length);
    const pct = Math.round((goalsDone / goalsTotal) * 100);
    const hc = (k) => y.habitos.filter((h) => h.status === k).length;
    const trips = yearList(y.viajes, 'inicio');
    const tripMonths = new Set(trips.map((t) => monthOf(t.inicio))).size;
    const dark = yearList(darkRecs(y), 'fecha');
    const fel = yearList(y.felicidad, 'fecha');
    const dar = yearList(y.dar, 'fecha');
    const dec = yearList(y.decisiones, 'fecha');
    const thisMonth = now.getMonth();
    const inMonth = (l, k) => l.filter((x) => isCurrent && monthOf(x[k]) === thisMonth).length;
    const sinceLast = (tipo) => {
      const l = y.oscuridad.filter((x) => x.tipo === tipo).sort(byDateDesc('fecha'));
      if (!l.length) return 'sin registros';
      const d = daysBetween(l[0].fecha, todayISO());
      return d < 0 ? '' : d === 0 ? 'hoy' : `${d} días sin`;
    };
    const proc = y.habitos.filter((h) => h.status === 'proceso' && h.streakStart);

    return `
      <div class="section-head"><div class="kicker">Palabra ${year}</div>
        <h2 class="${y.lema ? 'palabra' : ''}">${y.lema ? esc(y.lema) : 'Dashboard'}</h2>
        <p><button class="linkbtn" id="editLema">${y.lema ? 'Cambiar palabra' : '+ Elegir la palabra del año'}</button></p></div>
      <div class="card link" data-go="oscuridad">
        <div class="card-title"><h3>${badge('check', 'green')}Rachas limpias</h3><span class="meta">${dark.length} recaídas en ${year}</span></div>
        <div class="streak-tiles">${DARK.map((d) => { const s = streakInfo(d.key);
          const tone = s ? streakTone(s.current) : '';
          return `<div class="st ${tone}" data-detail="${d.key}" role="button">${s && s.isRecord ? '<span class="sr-badge sm">Récord</span>' : ''}
            <div class="st-num">${s ? s.current : '—'}</div><div class="st-unit">${s ? (s.current === 1 ? 'día' : 'días') : ''}</div>
            <div class="st-lbl">${SIN_LABEL[d.key]}</div>
            ${s ? `<div class="st-sub">${s.fromStart && !s.current ? 'empiezas hoy' : s.isRecord ? (s.next ? `meta ${s.next}` : 'máximo') : `récord ${s.prevBest}`}</div>` : ''}</div>`; }).join('')}</div>
      </div>

      <div class="card link" data-go="habitos">
        <div class="card-title"><h3>${badge('habitos', 'accent')}Hábitos</h3></div>
        <div class="stats">
          <div class="stat green"><div class="n">${hc('conseguido')}</div><div class="l">Conseguidos</div></div>
          <div class="stat accent"><div class="n">${hc('proceso')}</div><div class="l">En proceso</div></div>
          <div class="stat night"><div class="n">${hc('banquillo')}</div><div class="l">Banquillo</div></div>
        </div>
        ${proc.map((h) => { const d = habitDays(h);
          return `<div class="prow"><div class="top"><span>${esc(h.name)}</span><span>${d}/${HABIT_GOAL} días</span></div>
          <div class="progress"><i style="width:${Math.min(100, (d / HABIT_GOAL) * 100)}%"></i></div></div>`; }).join('')}
      </div>

      <div class="card link" data-go="viajes">
        <div class="card-title"><h3>${badge('viajes', 'sky')}Viajes</h3><span class="meta">${trips.length} viajes · ${tripMonths}/12 meses</span></div>
        ${monthBars(countByMonth(y.viajes, 'inicio'), 'sky')}
      </div>

      <div class="card link" data-go="luz">
        <div class="card-title"><h3>${badge('luz', 'gold')}Luces y sombras</h3></div>
        <div class="stats">
          <div class="stat gold"><div class="n">${fel.length}</div><div class="l">Momentos de felicidad${isCurrent ? `<br>${inMonth(fel, 'fecha')} este mes` : ''}</div></div>
          <div class="stat green"><div class="n">${dar.length}</div><div class="l">Dar sin esperar nada${isCurrent ? `<br>${inMonth(dar, 'fecha')} este mes` : ''}</div></div>
          <div class="stat sky"><div class="n">${dec.length}</div><div class="l">Decisiones sin pensar (Asertividad)${isCurrent ? `<br>${inMonth(dec, 'fecha')} este mes` : ''}</div></div>
        </div>
      </div>
      <div class="card"><div class="hero">${ring(pct, 'var(--green)')}
        <div><div class="t">${goalsDone} de ${goalsTotal} objetivos conseguidos</div>
        <div class="s">${isCurrent ? `${now.getDate()} de ${MONTHS_FULL[thisMonth]} · semana ${Math.ceil(((now - start) / 86400000 + start.getDay() + 1) / 7)} · quedan ${Math.ceil((end - now) / 86400000)} días` : (timePct === 100 ? 'Año cerrado' : 'Año por empezar')}</div>
        <div class="progress" style="margin-top:10px"><i style="width:${timePct}%"></i></div>
        <div class="s">${timePct}% del año transcurrido</div></div></div></div>

      <div class="card link" data-go="objetivos">
        <div class="card-title"><h3>${badge('objetivos', 'green')}Objetivos</h3><span class="meta">${goalsDone}/${goalsTotal}</span></div>
        ${AREAS.map((a) => { const l = y.objetivos[a.key]; const d = l.filter((g) => g.done).length; const t = Math.max(2, l.filter((g) => g.text.trim()).length);
          return `<div class="prow"><div class="top"><span>${a.label}</span><span>${d}/${t}</span></div><div class="progress green"><i style="width:${(d / t) * 100}%"></i></div></div>`; }).join('')}
        ${goalsSet < 6 ? `<p class="insight">Te faltan <b>${6 - goalsSet}</b> objetivo${6 - goalsSet > 1 ? 's' : ''} por definir.</p>` : ''}
      </div>

      <button class="fab" id="quickAdd">${ic('plus')}<span>Apuntar</span></button>`;
  }
  function bindResumen(v) {
    $('#editLema', v).addEventListener('click', () => lemaSheet());
    $$('[data-detail]', v).forEach((el) => el.addEventListener('click', (e) => { e.stopPropagation(); openDark(el.dataset.detail); }));
    $('#quickAdd', v).addEventListener('click', () => quickAddSheet());
    $$('[data-go]', v).forEach((c) => c.addEventListener('click', () => {
      tab = c.dataset.go;
      $$('#tabbar button').forEach((x) => x.classList.toggle('active', x.dataset.tab === tab));
      window.scrollTo(0, 0);
      render();
    }));
  }

  function lemaSheet() {
    const y = Y();
    openSheet(`
      <h3>Palabra ${year}</h3>
      <p class="muted" style="margin:-4px 0 14px;font-size:14px">Una sola palabra que resuma todo lo que tiene que ser este año.</p>
      <form id="lf">
        <label>Palabra del año<input name="lema" value="${esc(y.lema)}" placeholder="Ej. ELEGERE" maxlength="30"
          autocapitalize="characters" autocomplete="off" autocorrect="off" spellcheck="false" style="text-transform:uppercase;letter-spacing:.08em;font-weight:600" /></label>
        <div class="sheet-actions"><button type="submit" class="btn primary">Guardar</button></div>
      </form>`, (el) => {
      const inp = $('#lf input', el);
      inp.addEventListener('input', () => { const v = inp.value.replace(/\s+/g, ''); if (v !== inp.value) { inp.value = v; toast('Solo una palabra'); } });
      $('#lf', el).addEventListener('submit', (e) => {
        e.preventDefault();
        const w = toPalabra(inp.value);
        if (w && !isPalabra(w)) { toast('Solo una palabra, sin símbolos'); return; }
        y.lema = w; y.palabraOk = true; closeSheet(); commit();
      });
    });
  }
  function quickAddSheet() {
    const opts = [
      ['viajes', 'Viaje', 'sky', () => tripSheet(null)],
      ['luz', 'Momento feliz', 'gold', () => { luzFilter = 'felicidad'; happySheet(null); }],
      ['dar', 'Dar sin esperar', 'green', () => { luzFilter = 'dar'; giveSheet(null); }],
      ['decision', 'Decisión sin pensar (Asertividad)', 'sky', () => { luzFilter = 'decisiones'; decisionSheet(null); }],
      ['borrachera', 'Borrachera', 'night', () => darkSheet(null, 'borrachera')],
      ['atracon', 'Atracón', 'night', () => darkSheet(null, 'atracon')],
      ['malo', 'Ponerme malo', 'night', () => darkSheet(null, 'malo')],
      ['gluten', 'Gluten', 'night', () => darkSheet(null, 'gluten')],
      ['domicilio', 'Pedir a domicilio', 'night', () => darkSheet(null, 'domicilio')],
      ['habitos', 'Hábito', 'accent', () => habitSheet(null)],
      ['peso', 'Peso', 'accent', () => pesoSheet(null)],
      ['objetivos', 'Objetivo', 'green', () => goalSheet('fisica')],
    ];
    openSheet(`<h3>¿Qué quieres apuntar?</h3><div class="qgrid">${opts.map((o, i) => `<button class="qbtn" data-q="${i}">${badge(o[0], o[2])}<span>${o[1]}</span></button>`).join('')}</div>`, (el) => {
      $$('[data-q]', el).forEach((b) => b.addEventListener('click', () => { closeSheet(); opts[Number(b.dataset.q)][3](); }));
    });
  }

  // ----- Resumen del año (texto libre) -----
  const wordCount = (t) => (String(t || '').trim().match(/\S+/g) || []).length;
  function viewAnual() {
    const y = Y();
    const goals = AREAS.flatMap((a) => y.objetivos[a.key].filter((g) => g.done && g.text.trim()).map((g) => g.text.trim()));
    const habits = y.habitos.filter((h) => h.status === 'conseguido').map((h) => h.name);
    const trips = yearList(y.viajes, 'inicio');
    const pistas = [
      goals.length ? `<li><b>Objetivos conseguidos:</b> ${goals.map(esc).join(' · ')}</li>` : '',
      habits.length ? `<li><b>Hábitos consolidados:</b> ${habits.map(esc).join(' · ')}</li>` : '',
      trips.length ? `<li><b>Viajes:</b> ${trips.map((t) => esc(t.destino)).join(' · ')}</li>` : '',
      `<li><b>Luces y sombras:</b> ${yearList(y.felicidad, 'fecha').length} momentos de felicidad · ${yearList(y.dar, 'fecha').length} veces dando sin esperar nada</li>`,
    ].join('');
    const n = wordCount(y.resumenAnual);
    return `
      <div class="section-head"><div class="kicker">Resumen ${year}${y.lema ? ` · ${esc(y.lema)}` : ''}</div><h2>Lo que he conseguido este año</h2>
        <p>Escríbelo al final del año, con calma. Ser consciente de lo que logras también es parte del plan.</p></div>
      <div class="card anual-card">
        <textarea id="anualText" class="anual-text" placeholder="Este año he conseguido…">${esc(y.resumenAnual)}</textarea>
        <div class="anual-foot"><span id="anualCount">${n} ${n === 1 ? 'palabra' : 'palabras'}</span><span>Se guarda solo</span></div>
      </div>
      <details class="card anual-pistas"><summary>Para ayudarte a recordar</summary><ul>${pistas}</ul></details>
      <button class="btn primary block" id="anualPdf">Descargar resumen del año en PDF</button>
      <p class="muted" style="font-size:12.5px;margin:8px 2px 0">Incluye lo que has escrito aquí y todo lo que has ido apuntando en ${year}.</p>`;
  }
  function bindAnual(v) {
    const ta = $('#anualText', v);
    const grow = () => { ta.style.height = 'auto'; ta.style.height = Math.max(260, ta.scrollHeight + 2) + 'px'; };
    grow();
    ta.addEventListener('input', () => {
      Y().resumenAnual = ta.value;
      const n = wordCount(ta.value);
      $('#anualCount', v).textContent = `${n} ${n === 1 ? 'palabra' : 'palabras'}`;
      grow();
      commit(false);
    });
    $('#anualPdf', v).addEventListener('click', () => yearPdf());
  }

  async function yearPdf() {
    if (!window.MiniPDF) { toast('No se pudo preparar el PDF'); return; }
    const y = Y();
    const pdf = window.MiniPDF({ title: `PEP ${year} · Resumen del año`, footer: `PEP · Plan Estratégico Personal · ${year}` });
    const n = (k, one, many) => `${k} ${k === 1 ? one : many}`;
    const C = { muted: '#6b7280', green: '#1f9d6a', red: '#c2414b' };

    pdf.kicker(`Plan Estratégico Personal · ${year}`);
    pdf.text(y.lema || `Resumen ${year}`, { size: 30, bold: true, lh: 1.25 });
    pdf.text(`Resumen del año · generado el ${fmtDate(todayISO())}`, { size: 10, color: C.muted });

    pdf.heading('Lo que he conseguido este año');
    if (y.resumenAnual.trim()) pdf.text(y.resumenAnual.trim(), { size: 11.5, lh: 1.6 });
    else pdf.text('Aún no has escrito tu resumen del año.', { color: C.muted });

    // Objetivos
    const goals = AREAS.flatMap((a) => y.objetivos[a.key].filter((g) => g.text.trim()));
    pdf.heading(`Objetivos · ${goals.filter((g) => g.done).length} de ${Math.max(6, goals.length)} conseguidos`);
    AREAS.forEach((a) => {
      const l = y.objetivos[a.key].filter((g) => g.text.trim());
      pdf.text(a.label, { bold: true, size: 11.5, lh: 1.8 });
      if (!l.length) pdf.bullet('Sin objetivos definidos', { color: C.muted });
      l.forEach((g) => pdf.bullet(`${g.text.trim()} — ${g.done ? `conseguido${g.date ? ' el ' + fmtDate(g.date) : ''}` : 'pendiente'}`, { dot: g.done ? C.green : C.muted, color: g.done ? '#1f2430' : C.muted }));
    });

    // Hábitos
    const hab = (k) => y.habitos.filter((h) => h.status === k);
    pdf.heading('Hábitos');
    pdf.text(`${n(hab('conseguido').length, 'hábito consolidado', 'hábitos consolidados')} · ${hab('proceso').length} en proceso · ${hab('banquillo').length} en el banquillo`, { color: C.muted, size: 10.5 });
    if (hab('conseguido').length) { pdf.text('Consolidados', { bold: true, lh: 1.8 }); hab('conseguido').forEach((h) => pdf.bullet(h.name, { dot: C.green })); }
    if (hab('proceso').length) { pdf.text('En proceso', { bold: true, lh: 1.8 }); hab('proceso').forEach((h) => pdf.bullet(`${h.name}${h.streakStart ? ` — ${habitDays(h)} de ${HABIT_GOAL} días` : ''}`)); }

    // Viajes
    const trips = yearList(y.viajes, 'inicio').sort((a, b) => String(a.inicio).localeCompare(String(b.inicio)));
    const tripDays = trips.reduce((s2, t) => s2 + (t.fin && t.fin >= t.inicio ? daysBetween(t.inicio, t.fin) + 1 : 1), 0);
    pdf.heading('Viajes');
    pdf.text(`${n(trips.length, 'viaje', 'viajes')} · ${n(tripDays, 'día', 'días')} fuera · ${new Set(trips.map((t) => monthOf(t.inicio))).size} de 12 meses con viaje`, { color: C.muted, size: 10.5 });
    trips.forEach((t) => pdf.bullet(`${t.destino} — ${t.soloMes ? MONTHS_FULL[monthOf(t.inicio)] : fmtDate(t.inicio)}${!t.soloMes && t.fin && t.fin !== t.inicio ? ' a ' + fmtDate(t.fin) : ''}${t.con ? ' · con ' + t.con : ''}`));

    // Oscuridad
    const dark = yearList(darkRecs(y), 'fecha');
    pdf.heading('Oscuridad/autodestrucción · rachas limpias');
    pdf.text(`${n(dark.length, 'recaída registrada', 'recaídas registradas')} en ${year}`, { color: C.muted, size: 10.5 });
    DARK.forEach((d) => {
      const c = dark.filter((x) => x.tipo === d.key).length;
      const si = streakInfo(d.key);
      pdf.bullet(`${d.label}: ${c} en ${year}${si ? ` · racha actual ${si.current} días · mejor racha ${si.best} días` : ''}`, { dot: c ? C.red : C.green });
    });

    // Luces y sombras
    const fel = yearList(y.felicidad, 'fecha').sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
    const dar = yearList(y.dar, 'fecha').sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
    const dec = yearList(y.decisiones, 'fecha').sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
    const when = (x) => (x.soloMes ? MONTHS_FULL[monthOf(x.fecha)] : fmtDate(x.fecha));
    pdf.heading('Luces y sombras');
    pdf.text(`${n(fel.length, 'momento', 'momentos')} de felicidad · ${n(dar.length, 'vez', 'veces')} dando sin esperar nada · ${n(dec.length, 'decisión', 'decisiones')} sin pensar`, { color: C.muted, size: 10.5 });
    if (y.felizCuando.length) { pdf.text('Cuándo soy más feliz', { bold: true, lh: 1.8 }); y.felizCuando.forEach((t) => pdf.bullet(typeof t === 'string' ? t : (t.text || t.texto || ''))); }
    if (fel.length) { pdf.text('Momentos de felicidad', { bold: true, lh: 1.8 }); fel.forEach((m) => pdf.bullet(`${when(m)} — ${m.texto}${m.tags && m.tags.length ? ` (${m.tags.join(', ')})` : ''}`, { dot: '#d9a21b' })); }
    if (dar.length) { pdf.text('Dar sin esperar nada', { bold: true, lh: 1.8 }); dar.forEach((m) => pdf.bullet(`${when(m)} — ${m.texto}${m.para ? ` (a ${m.para})` : ''}`, { dot: C.green })); }
    if (dec.length) { pdf.text('Decisiones sin pensar (Asertividad)', { bold: true, lh: 1.8 }); dec.forEach((m) => pdf.bullet(`${when(m)} — ${m.texto}${m.resultado ? ` · resultado: ${m.resultado}` : ''}`)); }

    // Peso
    const pesos = y.pesos.filter((p) => p.fecha && p.kg).sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
    if (pesos.length) {
      const kg = (v) => Number(v).toLocaleString('es-ES', { maximumFractionDigits: 1 }) + ' kg';
      pdf.heading('Peso');
      pdf.text(`De ${kg(pesos[0].kg)} (${fmtDate(pesos[0].fecha)}) a ${kg(pesos[pesos.length - 1].kg)} (${fmtDate(pesos[pesos.length - 1].fecha)})${Number(y.pesoObjetivo) ? ` · objetivo ${kg(y.pesoObjetivo)}` : ''}`);
    }

    const blob = pdf.output();
    const name = `PEP ${year} - Resumen del año.pdf`;
    const file = typeof File === 'function' ? new File([blob], name, { type: 'application/pdf' }) : null;
    const mobile = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    if (mobile && file && navigator.canShare && navigator.canShare({ files: [file] })) {
      try { await navigator.share({ files: [file], title: name }); return; } catch (e) { if (e && e.name === 'AbortError') return; }
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 10000);
  }

  // ----- Objetivos -----
  function viewObjetivos() {
    const y = Y();
    return `
      <div class="section-head"><div class="kicker">Objetivos ${year}</div><h2>Objetivos por área</h2>
        <p>Dos por área como base. Márcalos al conseguirlos y se guarda la fecha.</p></div>
      ${AREAS.map((a) => `
        <div class="card">
          <div class="card-title"><h3>${badge(a.icon, 'green')}${a.label}</h3>
            <span class="meta">${y.objetivos[a.key].filter((g) => g.done).length}/${Math.max(2, y.objetivos[a.key].filter((g) => g.text.trim()).length)}</span></div>
          ${y.objetivos[a.key].map((g, i) => `
            <div class="goal ${g.done ? 'done' : ''}">
              <button class="check ${g.done ? 'on' : ''}" data-area="${a.key}" data-i="${i}" aria-label="Marcar conseguido">${ic('check', '')}</button>
              <div class="goal-body">
                <textarea class="goal-text" rows="1" data-area="${a.key}" data-i="${i}" placeholder="Escribe el objetivo ${i + 1}">${esc(g.text)}</textarea>
                ${g.done ? `<div class="goal-meta">Conseguido el <input type="date" data-date-area="${a.key}" data-i="${i}" value="${esc(g.date)}" /></div>` : ''}
              </div>
              ${i >= 2 ? `<button class="icon-btn del-goal" data-del-area="${a.key}" data-i="${i}" aria-label="Eliminar objetivo"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>` : ''}
            </div>`).join('')}
          <button class="linkbtn" data-add-goal="${a.key}" style="margin-top:10px">+ Añadir objetivo</button>
        </div>`).join('')}`;
  }
  function goalSheet(area) {
    openSheet(`
      <h3>Nuevo objetivo</h3>
      <form id="gof">
        <label>Área<select name="area">${AREAS.map((a) => `<option value="${a.key}" ${a.key === area ? 'selected' : ''}>${a.label}</option>`).join('')}</select></label>
        <label>Objetivo<textarea name="text" required placeholder="Ej. Correr una media maratón"></textarea></label>
        <div class="sheet-actions"><button type="submit" class="btn primary">Guardar</button></div>
      </form>`, (el) => {
      $('#gof', el).addEventListener('submit', (e) => {
        e.preventDefault();
        const f = e.target;
        const text = f.text.value.trim();
        if (!text) return;
        const list = Y().objetivos[f.area.value];
        const empty = list.find((g) => !g.text.trim());
        if (empty) empty.text = text; else list.push({ text, done: false, date: '' });
        tab = 'objetivos';
        $$('#tabbar button').forEach((x) => x.classList.toggle('active', x.dataset.tab === tab));
        closeSheet(); commit(); toast('Objetivo añadido');
      });
    });
  }
  function isoWeek(s) {
    const d = parseISO(s); d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + 3 - ((d.getDay() + 6) % 7));
    const w1 = new Date(d.getFullYear(), 0, 4);
    return 1 + Math.round(((d - w1) / 86400000 - 3 + ((w1.getDay() + 6) % 7)) / 7);
  }
  // ----- Peso (sección propia): resultados semana a semana frente a las rachas de Oscuridad -----
  const fmtKg = (n) => Number(n).toLocaleString('es-ES', { maximumFractionDigits: 1 });
  const fmtDiff = (n) => (n > 0 ? '+' : n < 0 ? '−' : '') + fmtKg(Math.abs(n));
  function pesoWeeks(y) {
    const list = y.pesos.filter((p) => p.fecha && isFinite(Number(p.kg))).sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
    const dark = Object.values(state.years).flatMap((yy) => darkRecs(yy));
    return list.map((p, i) => {
      const prev = list[i - 1];
      const from = prev ? prev.fecha : (() => { const d = parseISO(p.fecha); d.setDate(d.getDate() - 6); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; })();
      // Fallos de Oscuridad entre el pesaje anterior (excluido) y este (incluido)
      const fallos = dark.filter((x) => x.fecha && x.fecha <= p.fecha && (prev ? x.fecha > from : x.fecha >= from));
      return { p, kg: Number(p.kg), diff: prev ? Number(p.kg) - Number(prev.kg) : null, fallos };
    });
  }
  function pesoInsight(weeks) {
    const w = weeks.filter((x) => x.diff != null);
    const clean = w.filter((x) => !x.fallos.length), dirty = w.filter((x) => x.fallos.length);
    if (clean.length < 2 || dirty.length < 2) return null;
    const avg = (l) => l.reduce((s2, x) => s2 + x.diff, 0) / l.length;
    return { a: avg(clean), b: avg(dirty), nc: clean.length, nd: dirty.length };
  }
  function viewPeso() {
    const y = Y();
    const weeks = pesoWeeks(y);
    const goal = Number(y.pesoObjetivo) || null;
    const first = weeks[0], last = weeks[weeks.length - 1];
    const thisWeek = isoWeek(todayISO());
    const isCurrent = year === new Date().getFullYear();
    const doneThisWeek = isCurrent && weeks.some((x) => isoWeek(x.p.fecha) === thisWeek && daysBetween(x.p.fecha, todayISO()) < 7);
    let chart = '';
    if (weeks.length > 1) {
      const vals = weeks.map((x) => x.kg).concat(goal ? [goal] : []);
      const min = Math.min(...vals) - 0.5, max = Math.max(...vals) + 0.5;
      const W = 320, H = 140;
      const x = (i) => (i / (weeks.length - 1)) * (W - 16) + 8;
      const yy = (v) => H - 8 - ((v - min) / (max - min)) * (H - 16);
      const tone = (wk) => (wk.diff == null ? 'var(--accent)' : !wk.fallos.length ? 'var(--green)' : wk.fallos.length >= 2 ? 'var(--red)' : 'var(--gold)');
      chart = `<svg viewBox="0 0 ${W} ${H}" class="peso-chart">
        ${goal ? `<line x1="0" x2="${W}" y1="${yy(goal)}" y2="${yy(goal)}" stroke="var(--green)" stroke-dasharray="4 4" stroke-width="1"/><text x="${W - 4}" y="${yy(goal) - 4}" text-anchor="end" fill="var(--green)" font-size="9">objetivo ${fmtKg(goal)}</text>` : ''}
        <polyline points="${weeks.map((w, i) => `${x(i)},${yy(w.kg)}`).join(' ')}" fill="none" stroke="var(--accent)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
        ${weeks.map((w, i) => `<circle cx="${x(i)}" cy="${yy(w.kg)}" r="3.6" fill="${tone(w)}"/>`).join('')}</svg>
        <div class="peso-legend"><span><i style="background:var(--green)"></i>semana sin fallos</span><span><i style="background:var(--gold)"></i>1 fallo</span><span><i style="background:var(--red)"></i>2 o más</span></div>`;
    }
    const ins = pesoInsight(weeks);
    return `
      <div class="section-head"><div class="kicker">Peso ${year}</div><h2>Resultados</h2>
        <p>Pésate una vez por semana. Si cumples las rachas (sin gluten, sin pedir a domicilio…), aquí se tiene que notar.</p></div>
      ${isCurrent ? `<button class="card peso-week ${doneThisWeek ? 'done' : ''}" id="addPesoWeek">
        ${badge(doneThisWeek ? 'check' : 'fisica', doneThisWeek ? 'green' : 'accent')}
        <div><div class="t">${doneThisWeek ? `Semana ${thisWeek} registrada` : `Registrar el peso de la semana ${thisWeek}`}</div>
        <div class="s">${doneThisWeek ? 'Vuelve la semana que viene' : 'Toca pesarse esta semana'}</div></div>${doneThisWeek ? '' : `<span class="go">${ic('plus')}</span>`}</button>` : ''}
      ${last ? `<div class="card">
        <div class="stats">
          <div class="stat accent"><div class="n">${fmtKg(last.kg)}</div><div class="l">kg ahora</div></div>
          <div class="stat ${last.kg - first.kg <= 0 ? 'green' : 'red'}"><div class="n">${fmtDiff(last.kg - first.kg)}</div><div class="l">kg desde el ${fmtDate(first.p.fecha).replace(/ \d{4}$/, '')}</div></div>
          <div class="stat green"><div class="n">${goal ? fmtKg(Math.max(0, last.kg - goal)) : '—'}</div><div class="l">${goal ? `kg para ${fmtKg(goal)}` : '<button class="linkbtn" id="setGoal">Poner objetivo</button>'}</div></div>
        </div>${chart}</div>` : '<div class="card"><div class="empty">Registra tu peso para empezar a ver la evolución.</div></div>'}
      ${ins ? `<div class="card"><div class="card-title"><h3>${badge('analisis', 'accent')}¿Se nota cumplir?</h3></div>
        <div class="stats two">
          <div class="stat green"><div class="n">${fmtDiff(ins.a)}</div><div class="l">kg de media en semanas sin fallos (${ins.nc})</div></div>
          <div class="stat red"><div class="n">${fmtDiff(ins.b)}</div><div class="l">kg de media en semanas con fallos (${ins.nd})</div></div>
        </div>
        <p class="insight">${ins.a < ins.b ? `Las semanas que cumples, el peso responde: <b>${fmtKg(Math.abs(ins.b - ins.a))} kg</b> mejor de media que las semanas con fallos.` : 'De momento no se ve diferencia clara entre semanas limpias y con fallos. Con más semanas se verá mejor.'}</p></div>` : ''}
      ${weeks.length ? `<div class="card"><div class="card-title"><h3>${badge('calendar')}Semana a semana</h3><span class="meta">${plural(weeks.length, 'pesaje', 'pesajes')}</span></div>
        ${weeks.slice().reverse().map((w) => `<div class="item peso-row" data-peso="${w.p.id}">
          <div class="body"><div class="title">Semana ${isoWeek(w.p.fecha)} <span class="muted">· ${fmtDate(w.p.fecha)}</span></div>
            <div class="desc">${w.fallos.length ? `${plural(w.fallos.length, 'fallo', 'fallos')}: ${Array.from(new Set(w.fallos.map((f) => (DARK.find((d) => d.key === f.tipo) || {}).one))).filter(Boolean).join(', ').toLowerCase()}` : 'Semana limpia'}</div></div>
          <div class="peso-kg"><b>${fmtKg(w.kg)}</b>${w.diff != null ? `<span class="${w.diff < 0 ? 'down' : w.diff > 0 ? 'up' : ''}">${fmtDiff(w.diff)}</span>` : ''}</div></div>`).join('')}
      </div>` : ''}
      ${fab('addPeso', 'Peso')}`;
  }
  function bindPeso(v) {
    const y = Y();
    $('#addPeso', v).addEventListener('click', () => pesoSheet(null));
    const wk = $('#addPesoWeek', v); if (wk) wk.addEventListener('click', () => pesoSheet(null));
    const sg = $('#setGoal', v); if (sg) sg.addEventListener('click', () => pesoSheet(null));
    $$('[data-peso]', v).forEach((el) => el.addEventListener('click', () => pesoSheet(y.pesos.find((p) => p.id === el.dataset.peso))));
  }
  function pesoSheet(p) {
    const y = Y();
    const isNew = !p;
    const d = p || { fecha: defaultDate(), kg: '' };
    openSheet(`
      <h3>${isNew ? 'Registrar peso' : 'Editar peso'}</h3>
      <form id="pf">
        <div class="row2">
          <label>Fecha<input type="date" name="fecha" required value="${esc(d.fecha)}" /></label>
          <label>Kg<input name="kg" required inputmode="decimal" value="${esc(String(d.kg).replace('.', ','))}" placeholder="Ej. 124,2" /></label>
        </div>
        <label>Peso objetivo (kg)<input name="obj" inputmode="decimal" value="${esc(String(y.pesoObjetivo || '').replace('.', ','))}" placeholder="Ej. 99" /></label>
        <div class="sheet-actions">
          ${isNew ? '' : '<button type="button" class="btn danger" id="del">Eliminar</button>'}
          <button type="submit" class="btn primary">Guardar</button>
        </div>
      </form>`, (el) => {
      $('#pf', el).addEventListener('submit', (e) => {
        e.preventDefault();
        const f = e.target;
        const kg = parseFloat(f.kg.value.replace(',', '.'));
        if (!f.fecha.value || !isFinite(kg)) { toast('Revisa la fecha y el peso'); return; }
        const obj = parseFloat(f.obj.value.replace(',', '.'));
        y.pesoObjetivo = isFinite(obj) ? obj : '';
        if (isNew) y.pesos.push({ id: uid(), fecha: f.fecha.value, kg });
        else Object.assign(p, { fecha: f.fecha.value, kg });
        closeSheet(); commit(); toast('Peso guardado');
      });
      const del = $('#del', el);
      if (del) del.addEventListener('click', () => {
        if (!confirm('¿Eliminar este registro de peso?')) return;
        y.pesos = y.pesos.filter((z) => z.id !== p.id);
        closeSheet(); commit();
      });
    });
  }
  function bindObjetivos(v) {
    const y = Y();
    $$('[data-add-goal]', v).forEach((b) => b.addEventListener('click', () => goalSheet(b.dataset.addGoal)));
    $$('[data-del-area]', v).forEach((b) => b.addEventListener('click', () => {
      if (!confirm('¿Eliminar este objetivo?')) return;
      y.objetivos[b.dataset.delArea].splice(Number(b.dataset.i), 1);
      commit();
    }));
    const grow = (el) => { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; };
    $$('.goal-text', v).forEach((inp) => {
      grow(inp);
      inp.addEventListener('input', () => {
        grow(inp);
        y.objetivos[inp.dataset.area][inp.dataset.i].text = inp.value;
        commit(false);
      });
    });
    $$('.check', v).forEach((b) => b.addEventListener('click', () => {
      const g = y.objetivos[b.dataset.area][b.dataset.i];
      g.done = !g.done;
      g.date = g.done ? (g.date || todayISO()) : '';
      if (g.done) toast('Objetivo conseguido');
      commit();
    }));
    $$('[data-date-area]', v).forEach((inp) => inp.addEventListener('change', () => {
      y.objetivos[inp.dataset.dateArea][inp.dataset.i].date = inp.value;
      commit(false);
    }));
  }

  const fab = (id, label) => `<button class="fab" id="${id}">${ic('plus')}<span>${label}</span></button>`;

  // ----- Hábitos -----
  function habitDays(h) {
    if (!h.streakStart) return 0;
    const d = daysBetween(h.streakStart, todayISO()) + 1;
    return Math.max(0, d);
  }
  function viewHabitos() {
    const y = Y();
    const prev = state.years[year - 1];
    const canImport = !y.habitos.length && prev && prev.habitos && prev.habitos.length;
    const cols = HABIT_COLS.map((c) => {
      const list = y.habitos.filter((h) => h.status === c.key)
        .sort((p, q) => (c.key === 'proceso' ? habitDays(q) - habitDays(p) : 0) || ((p.orden || 0) - (q.orden || 0)));
      return `<section class="kcol ${c.key}">
        <header class="kcol-head"><span class="kdot"></span><span class="ktitle">${c.label}</span><span class="kcount">${list.length}</span>
          <button class="kadd" data-add-col="${c.key}" aria-label="Añadir a ${c.label}">${ic('plus')}</button></header>
        <div class="kcol-body">${list.length ? list.map(habitTile).join('') : '<div class="kempty">Vacío</div>'}</div>
      </section>`;
    }).join('');
    return `
      <div class="section-head"><div class="kicker">Hábitos ${year}</div><h2>Consolidar hábitos</h2>
        <p>${HABIT_GOAL} días seguidos para pasar a conseguido. Toca un hábito para ver sus acciones.</p></div>
      ${canImport ? `<div class="card"><p style="margin:0 0 12px">Este año aún no tiene hábitos.</p><button class="btn primary sm" id="importHabits">Traer hábitos de ${year - 1}</button></div>` : ''}
      <div class="kanban">${cols}</div>
      ${fab('addHabit', 'Hábito')}`;
  }
  const habitCreated = (h) => h.createdAt || `${year}-01-01`;
  function habitAge(h) {
    const c = habitCreated(h);
    const n = Math.max(0, daysBetween(c, todayISO()) + 1);
    const { day, mon } = fmtShort(c);
    return `<div class="kage" title="Días desde que se creó el hábito">${ic('calendar')}<span><b>${n}</b> ${n === 1 ? 'día' : 'días'} · desde ${day} ${mon.toLowerCase()}</span></div>`;
  }
  function habitTile(h) {
    const d = habitDays(h);
    let meta = '';
    if (h.status === 'proceso') {
      meta = h.streakStart
        ? `<div class="kmeta"><b>${d}</b> / ${HABIT_GOAL} días</div><div class="progress kbar"><i style="width:${Math.min(100, (d / HABIT_GOAL) * 100)}%"></i></div>
           ${d >= HABIT_GOAL ? '<div class="kready">Listo para conseguido</div>' : ''}`
        : '<div class="kmeta muted">Sin racha</div>';
    } else if (h.status === 'conseguido') {
      meta = `<div class="kmeta kok">${ic('check')}${h.streakStart ? `${d} días` : 'Consolidado'}</div>`;
    } else if (h.month !== '' && h.month != null) {
      meta = `<div class="kmeta muted">${MONTHS_FULL[h.month]}</div>`;
    }
    return `<button class="ktile" data-habit="${h.id}"><div class="kname">${esc(h.name)}</div>${meta}${habitAge(h)}</button>`;
  }
  function habitAction(h, act) {
    if (act === 'start') { h.status = 'proceso'; h.streakStart = todayISO(); toast('Día 1. A por ello'); }
    if (act === 'reset') {
      const d = habitDays(h);
      if (!confirm(`¿Reiniciar la racha de "${h.name}"? Llevabas ${d} días.`)) return false;
      h.best = Math.max(h.best || 0, d - 1);
      h.attempts = (h.attempts || 0) + 1;
      h.streakStart = todayISO();
      toast('Racha reiniciada');
    }
    if (act === 'win') { h.best = Math.max(h.best || 0, habitDays(h)); h.status = 'conseguido'; h.wonDate = todayISO(); toast('Hábito consolidado'); }
    if (act === 'relapse') { h.status = 'proceso'; h.best = Math.max(h.best || 0, habitDays(h)); h.attempts = (h.attempts || 0) + 1; h.streakStart = todayISO(); h.wonDate = ''; }
    if (act === 'bench') { h.status = 'banquillo'; h.streakStart = ''; }
    return true;
  }
  function bindHabitos(v) {
    const y = Y();
    const imp = $('#importHabits', v);
    if (imp) imp.addEventListener('click', () => {
      y.habitos = state.years[year - 1].habitos.map((h) => ({ ...h, id: uid() }));
      commit();
      toast('Hábitos traídos del año anterior');
    });
    $('#addHabit', v).addEventListener('click', () => habitSheet(null, 'proceso'));
    $$('[data-add-col]', v).forEach((b) => b.addEventListener('click', () => habitSheet(null, b.dataset.addCol)));
    $$('[data-habit]', v).forEach((b) => b.addEventListener('click', () => habitSheet(y.habitos.find((x) => x.id === b.dataset.habit))));
  }
  function habitSheet(h, col) {
    const isNew = !h;
    const d = h || { name: '', status: col || 'proceso', month: new Date().getMonth(), notes: '', streakStart: (col || 'proceso') === 'proceso' ? todayISO() : '' };
    let actions = '', info = '';
    if (!isNew) {
      const dd = habitDays(h);
      const age = Math.max(0, daysBetween(habitCreated(h), todayISO()) + 1);
      const extra = [`${age} días desde que lo creaste`, h.best ? `Mejor racha: ${h.best} días` : '', h.attempts ? `${h.attempts} reinicio${h.attempts > 1 ? 's' : ''}` : '', h.wonDate ? `Conseguido el ${fmtDate(h.wonDate)}` : ''].filter(Boolean).join(' · ');
      if (h.status === 'proceso' && h.streakStart) {
        info = `<div class="hs-streak"><b>${dd}</b><span>días seguidos de ${HABIT_GOAL}</span></div><div class="progress" style="margin-bottom:6px"><i style="width:${Math.min(100, (dd / HABIT_GOAL) * 100)}%"></i></div>`;
        actions = `<button type="button" class="btn sm danger" data-hact="reset">He fallado, reiniciar</button>
          <button type="button" class="btn sm ${dd >= HABIT_GOAL ? 'primary' : ''}" data-hact="win">Marcar conseguido</button>
          <button type="button" class="btn sm ghost" data-hact="bench">Al banquillo</button>`;
      } else if (h.status === 'proceso') {
        actions = `<button type="button" class="btn sm primary" data-hact="start">Empezar racha hoy</button><button type="button" class="btn sm ghost" data-hact="bench">Al banquillo</button>`;
      } else if (h.status === 'banquillo') {
        actions = `<button type="button" class="btn sm primary" data-hact="start">Empezar hoy</button>`;
      } else {
        actions = `<button type="button" class="btn sm ghost" data-hact="relapse">Lo he perdido, volver a proceso</button>`;
      }
      if (extra) info += `<div class="habit-sub" style="margin-bottom:6px">${extra}</div>`;
    }
    openSheet(`
      <h3>${isNew ? 'Nuevo hábito' : esc(h.name)}</h3>
      ${isNew ? '' : `${info}<div class="habit-actions" style="margin:0 0 18px">${actions}</div><div class="sub-title">Editar</div>`}
      <form id="hf">
        <label>Hábito<input name="name" required value="${esc(d.name)}" placeholder="Ej. Meditar 10 minutos" /></label>
        <label>Columna<select name="status">${HABIT_COLS.map((c) => `<option value="${c.key}" ${c.key === d.status ? 'selected' : ''}>${c.label}</option>`).join('')}</select></label>
        <div class="row2">
          <label>Mes objetivo<select name="month"><option value="">—</option>${MONTHS_FULL.map((m, i) => `<option value="${i}" ${String(i) === String(d.month) ? 'selected' : ''}>${m}</option>`).join('')}</select></label>
          <label>Racha desde<input type="date" name="streakStart" value="${esc(d.streakStart || '')}" /></label>
        </div>
        <label>Creado el<input type="date" name="createdAt" value="${esc(isNew ? todayISO() : habitCreated(d))}" /></label>
        <label>Notas<textarea name="notes" placeholder="Por qué, cómo, cuándo">${esc(d.notes || '')}</textarea></label>
        <div class="sheet-actions">
          ${isNew ? '' : '<button type="button" class="btn danger" id="del">Eliminar</button>'}
          <button type="submit" class="btn primary">Guardar</button>
        </div>
      </form>`, (el) => {
      $$('[data-hact]', el).forEach((b) => b.addEventListener('click', () => {
        if (habitAction(h, b.dataset.hact)) { closeSheet(); commit(); }
      }));
      $('#hf', el).addEventListener('submit', (e) => {
        e.preventDefault();
        const f = e.target;
        const vals = { createdAt: f.createdAt.value || todayISO(), name: f.name.value.trim(), status: f.status.value, month: f.month.value === '' ? '' : Number(f.month.value), streakStart: f.streakStart.value, notes: f.notes.value.trim() };
        if (!vals.name) return;
        if (vals.status === 'proceso' && !vals.streakStart && (isNew || h.status !== 'proceso')) vals.streakStart = todayISO();
        if (isNew) Y().habitos.push({ id: uid(), attempts: 0, best: 0, ...vals });
        else Object.assign(h, vals);
        closeSheet(); commit();
      });
      const del = $('#del', el);
      if (del) del.addEventListener('click', () => {
        if (!confirm('¿Eliminar este hábito?')) return;
        const y = Y(); y.habitos = y.habitos.filter((x) => x.id !== h.id);
        closeSheet(); commit();
      });
    });
  }

  // ----- Viajes -----
  function viewViajes() {
    const y = Y();
    const trips = y.viajes.slice().sort(byDateDesc('inicio'));
    const yearTrips = yearList(y.viajes, 'inicio');
    const counts = countByMonth(y.viajes, 'inicio');
    const days = yearTrips.reduce((s, t) => s + (t.fin && t.fin >= t.inicio ? daysBetween(t.inicio, t.fin) + 1 : 1), 0);
    const exact = yearTrips.every((t) => !t.soloMes);
    const groups = {};
    trips.forEach((t) => { const k = monthOf(t.inicio); (groups[k] = groups[k] || []).push(t); });
    return `
      <div class="section-head"><div class="kicker">Viajes ${year}</div><h2>Viajes por mes</h2></div>
      <div class="card">
        <div class="stats">
          <div class="stat sky"><div class="n">${yearTrips.length}</div><div class="l">Viajes</div></div>
          <div class="stat"><div class="n">${exact ? days : `${days}+`}</div><div class="l">Días fuera${exact ? '' : ' (mín.)'}</div></div>
          <div class="stat green"><div class="n">${counts.filter(Boolean).length}<span style="font-size:14px;color:var(--muted)">/12</span></div><div class="l">Meses con viaje</div></div>
        </div>
        <div style="margin-top:18px">${monthBars(counts, 'sky')}</div>
      </div>
      ${trips.length ? Object.keys(groups).sort((a, b) => b - a).map((m) => `
        <div class="card"><div class="sub-title">${MONTHS_FULL[m]} · ${groups[m].length} viaje${groups[m].length > 1 ? 's' : ''}</div>
          ${groups[m].map((t) => `<div class="item" data-id="${t.id}">${dateBox(t.inicio, t.soloMes)}<div class="body">
            <div class="title">${esc(t.destino)}</div>
            <div class="desc">${t.soloMes ? `${MONTHS_FULL[monthOf(t.inicio)]} ${yearOf(t.inicio)} · sin fecha exacta` : fmtDate(t.inicio)}${!t.soloMes && t.fin && t.fin !== t.inicio ? ` – ${fmtDate(t.fin)} · ${daysBetween(t.inicio, t.fin) + 1} días` : ''}${t.con ? ` · con ${esc(t.con)}` : ''}</div>
            ${t.notas ? `<div class="desc">${esc(t.notas)}</div>` : ''}</div></div>`).join('')}
        </div>`).join('') : '<div class="empty-card">Aún no hay viajes registrados este año.</div>'}
      ${fab('addTrip', 'Viaje')}`;
  }
  function bindViajes(v) {
    const y = Y();
    $('#addTrip', v).addEventListener('click', () => tripSheet(null));
    $$('.item[data-id]', v).forEach((el) => el.addEventListener('click', () => tripSheet(y.viajes.find((t) => t.id === el.dataset.id))));
  }
  function defaultDate() {
    const now = new Date();
    return year === now.getFullYear() ? todayISO() : `${year}-01-01`;
  }
  function tripSheet(t) {
    const isNew = !t;
    const d = t || { destino: '', inicio: defaultDate(), fin: '', con: '', notas: '' };
    openSheet(`
      <h3>${isNew ? 'Nuevo viaje' : 'Editar viaje'}</h3>
      <form id="tf">
        <label>Destino<input name="destino" required value="${esc(d.destino)}" placeholder="Ej. Lisboa" /></label>
        <div class="row2">
          <label>Ida<input type="date" name="inicio" required value="${esc(d.inicio)}" /></label>
          <label>Vuelta<input type="date" name="fin" value="${esc(d.fin)}" /></label>
        </div>
        <label class="inline-check"><input type="checkbox" name="soloMes" ${d.soloMes ? 'checked' : ''} /> Solo sé el mes (sin día exacto)</label>
        <label>Con quién<input name="con" value="${esc(d.con)}" placeholder="Opcional" /></label>
        <label>Notas<textarea name="notas" placeholder="Lo mejor del viaje">${esc(d.notas)}</textarea></label>
        <div class="sheet-actions">
          ${isNew ? '' : '<button type="button" class="btn danger" id="del">Eliminar</button>'}
          <button type="submit" class="btn primary">Guardar</button>
        </div>
      </form>`, (el) => {
      $('#tf', el).addEventListener('submit', (e) => {
        e.preventDefault();
        const f = e.target;
        const vals = { destino: f.destino.value.trim(), inicio: f.inicio.value, fin: f.fin.value, con: f.con.value.trim(), notas: f.notas.value.trim(), soloMes: f.soloMes.checked };
        if (!vals.destino || !vals.inicio) return;
        if (vals.fin && vals.fin < vals.inicio) { toast('La vuelta no puede ser anterior a la ida'); return; }
        if (isNew) {
          if (yearOf(vals.inicio) !== year) year = yearOf(vals.inicio);
          Y().viajes.push({ id: uid(), ...vals });
        } else {
          Object.assign(t, vals);
        }
        closeSheet(); commit(); toast(isNew ? 'Viaje guardado' : 'Viaje actualizado');
      });
      const del = $('#del', el);
      if (del) del.addEventListener('click', () => {
        if (!confirm('¿Eliminar este viaje?')) return;
        const y = Y(); y.viajes = y.viajes.filter((x) => x.id !== t.id);
        closeSheet(); commit();
      });
    });
  }

  // ----- Rachas limpias -----
  const MILESTONES = [7, 15, 30, 60, 90, 180, 365, 730];
  // Solo cuentan los registros de tipos que siguen activos (los de tipos retirados se conservan pero no se muestran)
  const darkRecs = (yy) => ((yy && yy.oscuridad) || []).filter((x) => DARK.some((d) => d.key === x.tipo));
  const SIN_LABEL = { borrachera: 'sin borracheras', atracon: 'sin atracones', malo: 'sin ponerme malo', gluten: 'sin gluten', nohealthy: 'comiendo sano', domicilio: 'sin pedir a domicilio' };
  // Colores de racha: menos de 3 días en rojo, de 3 a 9 normal, 10 o más en verde
  const streakTone = (n) => (n >= 10 ? 'good' : n < 3 ? 'zero' : '');
  // KPIs que cuentan desde una fecha de inicio aunque aún no haya registros
  const STREAK_START = { gluten: '2026-11-21', nohealthy: '2026-11-21', domicilio: '2026-11-21' };
  function streakInfo(tipo) {
    const today = todayISO();
    const recs = Object.values(state.years).flatMap((yy) => (yy.oscuridad || [])
      .filter((x) => x.tipo === tipo && x.fecha && x.fecha <= today).map((x) => x.fecha));
    const start = STREAK_START[tipo] && STREAK_START[tipo] <= today ? STREAK_START[tipo] : null;
    const dates = Array.from(new Set(start ? [start, ...recs] : recs)).sort();
    if (!dates.length) return null;
    const last = dates[dates.length - 1];
    const fromStart = last === start && !recs.includes(start);
    const current = daysBetween(last, today);
    let best = 0;
    for (let i = 1; i < dates.length; i++) best = Math.max(best, daysBetween(dates[i - 1], dates[i]));
    const prevBest = best;
    best = Math.max(best, current);
    const next = MILESTONES.find((m) => m > current) || null;
    const isRecord = current > 0 && current >= prevBest;
    return { last, current, best, prevBest, next, isRecord, fromStart };
  }
  function streakRow(d, big) {
    const s = streakInfo(d.key);
    if (!s) return `<div class="streak-row" data-detail="${d.key}"><div class="sr-icon">${ic(d.icon)}</div><div class="sr-main">
      <div class="sr-num"><b>—</b></div><div class="sr-lbl">${SIN_LABEL[d.key]}</div><div class="sr-sub">Sin registros todavía</div></div></div>`;
    const target = s.isRecord ? (s.next || s.current) : s.prevBest;
    const pct = target ? Math.min(100, (s.current / target) * 100) : 100;
    const tone = streakTone(s.current);
    return `<div class="streak-row ${tone} ${big ? 'big' : ''}" data-detail="${d.key}">
      <div class="sr-icon">${ic(d.icon)}</div>
      <div class="sr-main">
        <div class="sr-top"><div class="sr-num"><b>${s.current}</b><span>${s.current === 1 ? 'día' : 'días'}</span></div>
          ${s.isRecord ? '<span class="sr-badge">Récord</span>' : ''}</div>
        <div class="sr-lbl">${SIN_LABEL[d.key]}</div>
        <div class="progress sr-bar"><i style="width:${pct}%"></i></div>
        <div class="sr-sub">${s.fromStart && !s.current ? 'Empiezas hoy, a por la racha' : s.isRecord
          ? (s.next ? `Superando tu récord · próxima meta: ${s.next} días` : 'Tu mejor racha de siempre')
          : `Récord: ${s.prevBest} días · te faltan ${s.prevBest - s.current} para batirlo`}${big ? (s.fromStart ? ` · contando desde el ${fmtDate(s.last)}` : ` · última vez el ${fmtDate(s.last)}`) : ''}</div>
      </div>
    </div>`;
  }
  function streaksCard(big) {
    return `<div class="card streaks-card">
      <div class="card-title"><h3>${badge('check', 'green')}Rachas limpias</h3><span class="meta">días seguidos</span></div>
      ${DARK.map((d) => streakRow(d, big)).join('')}
    </div>`;
  }

  // ----- Análisis: patrones y conclusiones calculados con reglas (sin salir de la app) -----
  const WD_PLURAL = ['domingos', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábados'];
  const pctTxt = (x) => `${Math.round(x * 100)}%`;
  const plural = (k, one, many) => `${k} ${k === 1 ? one : many}`;
  function analizar() {
    const y = Y();
    const now = new Date();
    const today = todayISO();
    const isCurrent = year === now.getFullYear();
    const yStart = `${year}-01-01`;
    const yEnd = isCurrent ? today : `${year}-12-31`;
    const elapsed = Math.max(1, daysBetween(yStart, yEnd) + 1);
    const monthsElapsed = isCurrent ? now.getMonth() + 1 : 12;
    const out = { oscuridad: [], luz: [], objetivos: [], habitos: [], viajes: [], peso: [], comparativa: [] };
    const add = (area, tone, title, text, score = 1) => out[area].push({ tone, title, text, score });

    // Días de viaje del año
    const trips = yearList(y.viajes, 'inicio');
    const tripDays = new Set();
    trips.filter((t) => !t.soloMes).forEach((t) => {
      const fin = t.fin && t.fin >= t.inicio ? t.fin : t.inicio;
      for (let d = parseISO(t.inicio); d <= parseISO(fin); d.setDate(d.getDate() + 1)) tripDays.add(`${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`);
    });
    const tripShare = Math.min(1, tripDays.size / elapsed);

    // ---- Oscuridad ----
    const dark = yearList(darkRecs(y), 'fecha').filter((x) => x.fecha <= yEnd);
    if (dark.length >= 4) {
      const wd = Array(7).fill(0); dark.forEach((x) => wd[parseISO(x.fecha).getDay()]++);
      const weekend = (wd[0] + wd[5] + wd[6]) / dark.length;
      if (weekend >= 0.6) add('oscuridad', 'bad', 'El fin de semana es tu punto débil', `El ${pctTxt(weekend)} de tus recaídas caen en viernes, sábado o domingo, aunque solo son el 43% de los días. Ahí es donde más rinde tener un plan.`, 3);
      else if (weekend <= 0.3) add('oscuridad', 'neutral', 'Las recaídas no son cosa del finde', `Solo el ${pctTxt(weekend)} cae en viernes, sábado o domingo: el detonante parece más la rutina de diario que el ocio.`, 2);
      const maxD = wd.indexOf(Math.max(...wd));
      if (wd[maxD] / dark.length >= 0.28) add('oscuridad', 'bad', `Ojo con los ${WD_PLURAL[maxD]}`, `${plural(wd[maxD], 'recaída', 'recaídas')} de ${dark.length} han sido en ${WD_PLURAL[maxD]} (${pctTxt(wd[maxD] / dark.length)}).`, 2);
      // Tendencia: primera mitad del periodo frente a la segunda
      const mid = Math.floor(monthsElapsed / 2);
      if (mid >= 2) {
        const a = dark.filter((x) => monthOf(x.fecha) < mid).length / mid;
        const b = dark.filter((x) => monthOf(x.fecha) >= mid).length / (monthsElapsed - mid);
        if (a > 0 && b <= a * 0.6) add('oscuridad', 'good', 'Vas a menos', `Has pasado de ${a.toLocaleString('es-ES', { maximumFractionDigits: 1 })} recaídas al mes en la primera parte del año a ${b.toLocaleString('es-ES', { maximumFractionDigits: 1 })} en la segunda. Lo que estás haciendo funciona.`, 3);
        else if (b > 0 && b >= Math.max(a, 0.5) * 1.5) add('oscuridad', 'bad', 'Vas a más', `De ${a.toLocaleString('es-ES', { maximumFractionDigits: 1 })} recaídas al mes en la primera parte del año a ${b.toLocaleString('es-ES', { maximumFractionDigits: 1 })} en la segunda. Merece la pena pararse a ver qué ha cambiado.`, 3);
      }
      // Mes más difícil
      const bm = countByMonth(dark, 'fecha'); const mm = bm.indexOf(Math.max(...bm));
      if (bm[mm] >= 3) add('oscuridad', 'neutral', `${MONTHS_FULL[mm][0].toUpperCase() + MONTHS_FULL[mm].slice(1)} fue el mes más difícil`, `${plural(bm[mm], 'recaída', 'recaídas')} ese mes. ¿Qué estaba pasando entonces?`, 1);
      // Tipos que vienen encadenados (B en los 0-1 días siguientes a A)
      let bestPair = null;
      DARK.forEach((A) => DARK.forEach((B) => {
        if (A.key === B.key) return;
        const as = dark.filter((x) => x.tipo === A.key);
        if (as.length < 2) return;
        const hits = as.filter((x) => dark.some((z) => z.tipo === B.key && daysBetween(x.fecha, z.fecha) >= 0 && daysBetween(x.fecha, z.fecha) <= 1)).length;
        if (hits >= 2 && hits / as.length >= 0.4 && (!bestPair || hits > bestPair.hits)) bestPair = { A, B, hits, n: as.length };
      }));
      if (bestPair) add('oscuridad', 'bad', `Una cosa lleva a la otra: ${bestPair.A.one.toLowerCase()} y ${bestPair.B.one.toLowerCase()}`, `En ${bestPair.hits} de ${bestPair.n} veces, después de «${bestPair.A.one.toLowerCase()}» vino «${bestPair.B.one.toLowerCase()}» ese mismo día o al siguiente. Cortar lo primero te ahorra lo segundo.`, 3);
      // Recaídas viajando
      if (tripDays.size >= 5) {
        const inTrip = dark.filter((x) => tripDays.has(x.fecha)).length / dark.length;
        if (inTrip >= tripShare * 2 && inTrip >= 0.2) add('oscuridad', 'bad', 'De viaje te cuesta más', `El ${pctTxt(inTrip)} de las recaídas fueron viajando, aunque de viaje solo has pasado el ${pctTxt(tripShare)} del año.`, 2);
        else if (inTrip <= tripShare * 0.5) add('oscuridad', 'good', 'De viaje te cuidas', `Viajando has tenido menos recaídas de lo que te tocaría por tiempo (${pctTxt(inTrip)} de las recaídas en un ${pctTxt(tripShare)} del año).`, 1);
      }
    }
    // Rachas
    const rachas = DARK.map((d) => ({ d, s: streakInfo(d.key), c: dark.filter((x) => x.tipo === d.key).length })).filter((r) => r.s);
    if (rachas.length) {
      const best = rachas.slice().sort((a, b) => b.s.current - a.s.current)[0];
      if (best.s.current >= 7) add('oscuridad', 'good', `Tu mejor racha: ${best.s.current} días ${SIN_LABEL[best.d.key]}`, best.s.isRecord ? 'Es tu récord. Cada día que sumas es nuevo territorio.' : `Tu récord está en ${best.s.prevBest} días; te faltan ${best.s.prevBest - best.s.current}.`, 2);
      const worst = rachas.slice().sort((a, b) => b.c - a.c)[0];
      if (worst.c >= 3) add('oscuridad', 'neutral', `${worst.d.label} es lo que más se repite`, `${plural(worst.c, 'vez', 'veces')} en ${year}, el ${pctTxt(worst.c / Math.max(1, dark.length))} de todo lo registrado en Oscuridad/autodestrucción. Si eliges una sola batalla, es esta.`, 2);
    }
    if (!dark.length && isCurrent && monthsElapsed > 1) add('oscuridad', 'good', 'Año sin recaídas registradas', 'No hay nada apuntado en Oscuridad/autodestrucción este año. Si es real, es un logro enorme.', 2);

    // ---- Luces y sombras ----
    const fel = yearList(y.felicidad, 'fecha');
    const dar = yearList(y.dar, 'fecha');
    const dec = yearList(y.decisiones, 'fecha');
    if (fel.length >= 3) {
      const tc = {}; const ti = {};
      fel.forEach((m) => (m.tags || []).forEach((t) => { tc[t] = (tc[t] || 0) + 1; ti[t] = (ti[t] || 0) + (Number(m.intensidad) || 0); }));
      const tags = Object.keys(tc).sort((a, b) => tc[b] - tc[a]);
      if (tags.length) {
        const top = tags.slice(0, 3);
        add('luz', 'good', `Lo que más te da luz: ${top.join(', ').toLowerCase()}`, `${top.map((t) => `${t} aparece en ${plural(tc[t], 'momento', 'momentos')}`).join('; ')} de tus ${fel.length} momentos felices.`, 3);
        const withI = tags.filter((t) => tc[t] >= 2);
        const avg = fel.reduce((s2, m) => s2 + (Number(m.intensidad) || 0), 0) / fel.length;
        if (withI.length && avg) {
          const ti2 = withI.sort((a, b) => ti[b] / tc[b] - ti[a] / tc[a])[0];
          const v = ti[ti2] / tc[ti2];
          if (v >= avg + 0.4) add('luz', 'good', `Los momentos con «${ti2}» son los más intensos`, `Les das un ${v.toLocaleString('es-ES', { maximumFractionDigits: 1 })} de 5 de media, frente al ${avg.toLocaleString('es-ES', { maximumFractionDigits: 1 })} del resto.`, 2);
        }
      }
      const exact = fel.filter((m) => !m.soloMes);
      if (exact.length >= 5) {
        const wd = Array(7).fill(0); exact.forEach((m) => wd[parseISO(m.fecha).getDay()]++);
        const md = wd.indexOf(Math.max(...wd));
        if (wd[md] / exact.length >= 0.28) add('luz', 'neutral', `Los ${WD_PLURAL[md]} vibras más`, `${plural(wd[md], 'momento feliz', 'momentos felices')} de ${exact.length} fueron en ${WD_PLURAL[md]}.`, 1);
        if (tripDays.size >= 5) {
          const inT = exact.filter((m) => tripDays.has(m.fecha)).length / exact.length;
          if (tripShare > 0 && inT >= tripShare * 2 && inT >= 0.2) add('luz', 'good', 'Viajar te hace feliz (y se nota)', `El ${pctTxt(inT)} de tus momentos felices fueron de viaje, aunque solo has viajado el ${pctTxt(tripShare)} del año: viajando eres unas ${Math.round(inT / tripShare)} veces más propenso a vivir un momento así.`, 3);
        }
      }
      // Meses con luz frente a recaídas
      const fm = countByMonth(fel, 'fecha').slice(0, monthsElapsed); const dm = countByMonth(dark, 'fecha').slice(0, monthsElapsed);
      if (monthsElapsed >= 4 && dark.length >= 4) {
        const sorted = fm.slice().sort((a, b) => a - b); const med = sorted[Math.floor(sorted.length / 2)];
        const hi = fm.map((v, i) => (v > med ? i : -1)).filter((i) => i >= 0); const lo = fm.map((v, i) => (v <= med ? i : -1)).filter((i) => i >= 0);
        if (hi.length && lo.length) {
          const a = hi.reduce((s2, i) => s2 + dm[i], 0) / hi.length; const b = lo.reduce((s2, i) => s2 + dm[i], 0) / lo.length;
          if (b >= a * 1.5 && b - a >= 1) add('luz', 'good', 'Más luz, menos oscuridad', `En los meses con más momentos felices tuviste ${a.toLocaleString('es-ES', { maximumFractionDigits: 1 })} recaídas de media; en el resto, ${b.toLocaleString('es-ES', { maximumFractionDigits: 1 })}. Buscar luz también te protege.`, 3);
        }
      }
      const fmAll = countByMonth(fel, 'fecha').slice(0, monthsElapsed);
      const empty = fmAll.map((v, i) => (v ? -1 : i)).filter((i) => i >= 0 && !(isCurrent && i === now.getMonth()));
      if (empty.length >= 2) add('luz', 'neutral', 'Meses sin momentos apuntados', `${empty.map((i) => MONTHS_FULL[i]).join(', ')}. ¿No los hubo o no los apuntaste?`, 1);
    } else add('luz', 'neutral', 'Faltan momentos para ver patrones', `Llevas ${plural(fel.length, 'momento feliz', 'momentos felices')}. Con unos pocos más (y etiquetas) saldrá qué te da luz.`, 0);
    if (dar.length) {
      const per = dar.length / monthsElapsed;
      add('luz', per >= 1 ? 'good' : 'neutral', `Das sin esperar nada ${per >= 1 ? `unas ${Math.round(per)} veces al mes` : `una vez cada ${Math.round(1 / per)} meses`}`, `${plural(dar.length, 'vez', 'veces')} en ${year}.${dar.filter((m) => m.para).length ? ` A quien más: ${(() => { const c = {}; dar.forEach((m) => { if (m.para) c[m.para] = (c[m.para] || 0) + 1; }); return Object.keys(c).sort((a, b) => c[b] - c[a])[0]; })()}.` : ''}`, 1);
    }
    if (dec.length) add('luz', 'good', `${plural(dec.length, 'decisión', 'decisiones')} con asertividad`, dec.filter((m) => m.resultado).length ? `${dec.filter((m) => m.resultado).length} con resultado apuntado. Releerlas ayuda a confiar más en ti la próxima vez.` : 'Apunta el resultado de cada una: verás que decidir rápido suele salir bien.', 1);

    // ---- Objetivos ----
    const yearPct = elapsed / (daysBetween(yStart, `${year}-12-31`) + 1);
    const goals = AREAS.map((a) => ({ a, l: y.objetivos[a.key].filter((g) => g.text.trim()) }));
    const all = goals.flatMap((g) => g.l); const done = all.filter((g) => g.done);
    if (all.length) {
      const gp = done.length / Math.max(6, all.length);
      if (gp >= yearPct) add('objetivos', 'good', 'Vas por delante del calendario', `${done.length} de ${Math.max(6, all.length)} objetivos conseguidos (${pctTxt(gp)}) con el ${pctTxt(yearPct)} del año pasado.`, 2);
      else add('objetivos', 'bad', 'Los objetivos van por detrás del calendario', `${pctTxt(gp)} conseguido con el ${pctTxt(yearPct)} del año pasado. Pendientes: ${all.filter((g) => !g.done).map((g) => g.text.trim()).join(', ')}.`, isCurrent ? 3 : 2);
      const byArea = goals.map((g) => ({ ...g, p: g.l.length ? g.l.filter((x) => x.done).length / g.l.length : 0 }));
      const strong = byArea.slice().sort((a, b) => b.p - a.p)[0]; const weak = byArea.slice().sort((a, b) => a.p - b.p)[0];
      if (strong.p > weak.p) add('objetivos', 'neutral', `Tu área más fuerte: ${strong.a.label.toLowerCase()}`, `La que más se está quedando atrás es la ${weak.a.label.toLowerCase()}.`, 1);
      const dated = done.filter((g) => g.date).sort((a, b) => a.date.localeCompare(b.date));
      if (dated.length >= 2) add('objetivos', 'neutral', `Logros entre ${MONTHS_FULL[monthOf(dated[0].date)]} y ${MONTHS_FULL[monthOf(dated[dated.length - 1].date)]}`, `El primero fue «${dated[0].text.trim()}» y el último «${dated[dated.length - 1].text.trim()}».`, 0);
    }
    if (all.length < 6) add('objetivos', 'neutral', `Te ${6 - all.length === 1 ? 'falta' : 'faltan'} ${plural(6 - all.length, 'objetivo', 'objetivos')} por definir`, 'Lo que no se escribe es más fácil que no pase.', 1);

    // ---- Hábitos ----
    const hab = (k) => y.habitos.filter((h) => h.status === k);
    if (y.habitos.length) {
      if (hab('conseguido').length) add('habitos', 'good', `${plural(hab('conseguido').length, 'hábito consolidado', 'hábitos consolidados')}`, hab('conseguido').map((h) => h.name).join(', ') + '.', 2);
      const close = hab('proceso').filter((h) => h.streakStart).map((h) => ({ h, d: habitDays(h) })).filter((x) => x.d < HABIT_GOAL).sort((a, b) => b.d - a.d)[0];
      if (close && close.d >= HABIT_GOAL / 2) add('habitos', 'good', `«${close.h.name}» está a punto`, `${close.d} de ${HABIT_GOAL} días. Te faltan ${HABIT_GOAL - close.d} para darlo por consolidado.`, 2);
      if (hab('banquillo').length >= 3 && hab('banquillo').length > hab('proceso').length) add('habitos', 'neutral', 'Mucho banquillo', `Tienes ${hab('banquillo').length} hábitos esperando y ${hab('proceso').length} en proceso. Mejor pocos y de verdad.`, 1);
      if (!hab('proceso').length && hab('banquillo').length) add('habitos', 'neutral', 'Ningún hábito en marcha', `Saca uno del banquillo: ${hab('banquillo')[0].name}, por ejemplo.`, 1);
    }

    // ---- Viajes ----
    if (trips.length) {
      const ms = new Set(trips.map((t) => monthOf(t.inicio)));
      const sorted = trips.map((t) => t.inicio).sort();
      let gap = 0, gapFrom = null;
      [yStart, ...sorted, yEnd].forEach((d, i, arr) => { if (i) { const g = daysBetween(arr[i - 1], d); if (g > gap) { gap = g; gapFrom = arr[i - 1]; } } });
      add('viajes', 'neutral', `${plural(trips.length, 'viaje', 'viajes')} en ${ms.size} de ${monthsElapsed} meses`, `${tripDays.size ? `${plural(tripDays.size, 'día', 'días')} fuera de casa (${pctTxt(tripShare)} del año). ` : ''}El periodo más largo sin viajar fue de ${gap} días, desde ${fmtDate(gapFrom)}.`, 1);
      const con = {}; trips.forEach((t) => { if (t.con) con[t.con] = (con[t.con] || 0) + 1; });
      const tc = Object.keys(con).sort((a, b) => con[b] - con[a])[0];
      if (tc && con[tc] >= 2) add('viajes', 'neutral', `Tu compañía de viaje: ${tc}`, `${plural(con[tc], 'viaje', 'viajes')} juntos este año.`, 1);
    }

    // ---- Peso ----
    const pesos = y.pesos.filter((p) => p.fecha && p.kg).sort((a, b) => String(a.fecha).localeCompare(String(b.fecha)));
    if (pesos.length >= 2) {
      const f = pesos[0], l = pesos[pesos.length - 1];
      const diff = Number(l.kg) - Number(f.kg); const months = Math.max(0.5, daysBetween(f.fecha, l.fecha) / 30.4);
      const rate = diff / months; const goal = Number(y.pesoObjetivo);
      let txt = `${diff <= 0 ? 'Has bajado' : 'Has subido'} ${Math.abs(diff).toLocaleString('es-ES', { maximumFractionDigits: 1 })} kg desde el ${fmtDate(f.fecha)} (${Math.abs(rate).toLocaleString('es-ES', { maximumFractionDigits: 1 })} kg al mes).`;
      if (goal && rate < 0 && Number(l.kg) > goal) { const m = Math.ceil((Number(l.kg) - goal) / -rate); txt += ` A este ritmo llegarías a ${goal.toLocaleString('es-ES')} kg en unos ${plural(m, 'mes', 'meses')}.`; }
      add('peso', diff <= 0 ? 'good' : 'bad', diff <= 0 ? 'El peso va en buena dirección' : 'El peso va al alza', txt, 2);
    }
    const pi = pesoInsight(pesoWeeks(y));
    if (pi && pi.a < pi.b) add('peso', 'good', 'Cumplir se nota en la báscula', `Las semanas sin fallos en Oscuridad/autodestrucción el peso cambia ${fmtDiff(pi.a)} kg de media; las semanas con fallos, ${fmtDiff(pi.b)} kg.`, 3);
    else if (pi) add('peso', 'neutral', 'Aún no se ve la relación con las rachas', `Semanas sin fallos: ${fmtDiff(pi.a)} kg de media; con fallos: ${fmtDiff(pi.b)} kg.`, 1);

    // ---- Comparativa con el año anterior (mismo periodo) ----
    const prev = state.years[year - 1];
    if (prev) {
      const cut = (s2) => `${year - 1}${s2.slice(4)}`;
      const pEnd = cut(yEnd);
      const pd = darkRecs(prev).filter((x) => x.fecha && yearOf(x.fecha) === year - 1 && x.fecha <= pEnd).length;
      const pf = (prev.felicidad || []).filter((x) => x.fecha && yearOf(x.fecha) === year - 1 && x.fecha <= pEnd).length;
      if (pd || dark.length) add('comparativa', dark.length <= pd ? 'good' : 'bad', `Oscuridad/autodestrucción: ${dark.length} frente a ${pd} en ${year - 1}`, `Contando hasta la misma fecha del año. ${dark.length < pd ? `${pd - dark.length} recaídas menos.` : dark.length > pd ? `${dark.length - pd} más que el año pasado.` : 'Igual que el año pasado.'}`, 2);
      if (pf || fel.length) add('comparativa', fel.length >= pf ? 'good' : 'neutral', `Momentos felices: ${fel.length} frente a ${pf} en ${year - 1}`, 'Contando hasta la misma fecha del año.', 1);
    }
    return out;
  }
  let analisisAt = null;
  function viewAnalisis() {
    const r = analizar();
    analisisAt = new Date();
    const AREAS_AN = [
      ['oscuridad', 'Oscuridad/autodestrucción', 'oscuridad', 'night'], ['luz', 'Luces y sombras', 'luz', 'gold'], ['objetivos', 'Objetivos', 'objetivos', 'green'],
      ['habitos', 'Hábitos', 'habitos', 'accent'], ['viajes', 'Viajes', 'viajes', 'sky'], ['peso', 'Peso', 'peso', 'accent'], ['comparativa', `Frente a ${year - 1}`, 'chart', ''],
    ];
    const row = (i) => `<div class="an-item ${i.tone}"><i></i><div><div class="an-t">${esc(i.title)}</div><div class="an-d">${esc(i.text)}</div></div></div>`;
    const top = Object.values(r).flat().filter((i) => i.score >= 2).sort((a, b) => b.score - a.score).slice(0, 3);
    const cards = AREAS_AN.filter(([k]) => r[k].length).map(([k, label, icon, tone]) => `
      <div class="card"><div class="card-title"><h3>${badge(icon, tone)}${label}</h3></div>${r[k].map(row).join('')}</div>`).join('');
    return `
      <div class="section-head"><div class="kicker">Análisis ${year}</div><h2>Patrones y conclusiones</h2>
        <p>Calculado con lo que has apuntado. Cuantos más datos, más fino.</p></div>
      <div class="an-refresh"><button class="btn primary" id="recalc">${ic('refresh')}Recalcular patrones</button>
        <span class="muted">Calculado a las ${pad(analisisAt.getHours())}:${pad(analisisAt.getMinutes())}</span></div>
      ${top.length ? `<div class="card an-top"><div class="card-title"><h3>${badge('analisis', 'accent')}Lo más destacado</h3></div>${top.map(row).join('')}</div>` : ''}
      ${cards || '<div class="card"><div class="empty">Todavía no hay datos suficientes en este año para sacar patrones.</div></div>'}`;
  }

  function bindAnalisis(v) {
    const b = $('#recalc', v);
    b.addEventListener('click', async () => {
      b.disabled = true; b.classList.add('busy');
      // Trae lo último guardado (por si apuntaste desde otro dispositivo) y vuelve a calcular
      try {
        await flush();
        if (!pending && !saving) {
          const { data } = await api('/api/data');
          if (data && data.years && !pending) { state = data; persistLocal(); }
        }
      } catch { /* sin conexión: se recalcula con lo que hay en el móvil */ }
      await new Promise((r) => setTimeout(r, 350));
      if (tab === 'analisis') { render(); toast('Patrones recalculados'); }
    });
  }

  // ----- Oscuridad -----
  function openDark(tipo) {
    tab = 'oscuridad';
    darkDetail = tipo;
    $$('#tabbar button').forEach((x) => x.classList.toggle('active', x.dataset.tab === tab));
    try { history.pushState({ dark: tipo }, ''); } catch { /* nada */ }
    window.scrollTo(0, 0);
    render();
  }
  window.addEventListener('popstate', () => { if (darkDetail) { darkDetail = null; render(); } });
  function closeDark() {
    if (history.state && history.state.dark) history.back();
    else { darkDetail = null; window.scrollTo(0, 0); render(); }
  }
  function viewDarkDetail() {
    const y = Y();
    const d = DARK.find((k) => k.key === darkDetail) || DARK[0];
    const all = y.oscuridad.filter((x) => x.tipo === d.key);
    const list = yearList(all, 'fecha').sort(byDateDesc('fecha'));
    const now = new Date();
    const isCurrent = year === now.getFullYear();
    const inMonth = list.filter((x) => isCurrent && monthOf(x.fecha) === now.getMonth()).length;
    return `
      <button class="linkbtn back-link" id="darkBack">‹ Oscuridad/autodestrucción</button>
      <div class="section-head"><div class="kicker">Oscuridad/autodestrucción ${year}</div><h2>${d.label}</h2></div>
      <div class="card streaks-card">${streakRow(d, true)}</div>
      <div class="stats" style="margin-bottom:12px">
        <div class="stat night"><div class="n">${list.length}</div><div class="l">en ${year}</div></div>
        ${isCurrent ? `<div class="stat night"><div class="n">${inMonth}</div><div class="l">este mes</div></div>` : ''}
      </div>
      <div class="card"><div class="card-title"><h3>${badge('chart')}Por meses</h3></div>${monthBars(countByMonth(all, 'fecha'), 'night')}</div>
      <div class="card"><div class="card-title"><h3>${badge('calendar')}Calendario</h3></div>${heatmap(list, 'fecha', 'l')}</div>
      <div class="card"><div class="card-title"><h3>${badge(d.icon, 'night')}Listado</h3><span class="meta">${list.length}</span></div>
        ${list.length ? list.map((x) => `<div class="item" data-id="${x.id}">${dateBox(x.fecha)}<div class="body"><div class="title">${d.one}</div>
            <div class="desc">${WEEKDAYS[parseISO(x.fecha).getDay()]}${x.nota ? ' · ' + esc(x.nota) : ''}</div></div></div>`).join('')
          : `<div class="empty">Nada registrado en ${year}.</div>`}
      </div>
      ${fab('addDark', 'Registrar')}`;
  }
  function viewOscuridad() {
    if (darkDetail) return viewDarkDetail();
    const y = Y();
    const list = yearList(darkRecs(y), 'fecha').sort(byDateDesc('fecha'));
    const last = (tipo) => y.oscuridad.filter((x) => x.tipo === tipo).sort(byDateDesc('fecha'))[0];
    const counts = countByMonth(darkRecs(y), 'fecha');
    return `
      <div class="section-head"><div class="kicker">Oscuridad/autodestrucción ${year}</div><h2>Lo que quiero reducir</h2>
        <p>Registrar sin juzgar. Ver el patrón es el primer paso.</p></div>
      ${streaksCard(true)}
      <div class="dark-grid">
        ${DARK.map((d) => {
          const l = last(d.key);
          const since = l ? daysBetween(l.fecha, todayISO()) : null;
          return `<div class="dark-btn" data-detail="${d.key}" role="button">
            ${badge(d.icon, 'night')}<div class="n">${list.filter((x) => x.tipo === d.key).length}</div>
            <div class="l">${d.label}</div>
            <div class="s">en ${year} · ver todo</div>
            <button class="plus" data-add="${d.key}">${ic('plus')}Registrar</button></div>`;
        }).join('')}
      </div>
      <div class="card"><div class="card-title"><h3>${badge('chart')}Por meses</h3><span class="meta">${list.length} en total</span></div>${monthBars(counts, 'night')}</div>
      <div class="card"><div class="card-title"><h3>${badge('calendar')}Calendario</h3></div>${heatmap(yearList(darkRecs(y), 'fecha'), 'fecha', 'l')}</div>
      <div class="card"><div class="card-title"><h3>Registro</h3></div>
        ${list.length ? list.map((x) => {
          const d = DARK.find((k) => k.key === x.tipo) || DARK[0];
          return `<div class="item" data-id="${x.id}">${dateBox(x.fecha)}<div class="body"><div class="title">${ic(d.icon)}${d.one}</div>
            <div class="desc">${WEEKDAYS[parseISO(x.fecha).getDay()]}${x.nota ? ' · ' + esc(x.nota) : ''}</div></div></div>`;
        }).join('') : '<div class="empty">Nada registrado este año.</div>'}
      </div>
      ${fab('addDark', 'Registro')}`;
  }
  function bindOscuridad(v) {
    const y = Y();
    if (darkDetail) $('#darkBack', v).addEventListener('click', closeDark);
    $$('[data-detail]', v).forEach((el) => el.addEventListener('click', () => openDark(el.dataset.detail)));
    $$('[data-add]', v).forEach((b) => b.addEventListener('click', (e) => { e.stopPropagation(); darkSheet(null, b.dataset.add); }));
    $('#addDark', v).addEventListener('click', () => darkSheet(null, darkDetail || 'borrachera'));
    $$('.item[data-id]', v).forEach((el) => el.addEventListener('click', () => darkSheet(y.oscuridad.find((x) => x.id === el.dataset.id))));
  }
  function darkSheet(x, tipo) {
    const isNew = !x;
    const d = x || { tipo, fecha: defaultDate(), nota: '' };
    openSheet(`
      <h3>${isNew ? 'Nuevo registro' : 'Editar registro'}</h3>
      <form id="df">
        <div class="chips">${DARK.map((k) => `<button type="button" class="chip ${k.key === d.tipo ? 'on' : ''}" data-tipo="${k.key}">${ic(k.icon)}${k.one}</button>`).join('')}</div>
        <label>Fecha<input type="date" name="fecha" required value="${esc(d.fecha)}" /></label>
        <label>Contexto (opcional)<textarea name="nota" placeholder="Qué pasó, con quién, cómo te sentiste">${esc(d.nota)}</textarea></label>
        <div class="sheet-actions">
          ${isNew ? '' : '<button type="button" class="btn danger" id="del">Eliminar</button>'}
          <button type="submit" class="btn primary">Guardar</button>
        </div>
      </form>`, (el) => {
      let sel = d.tipo;
      $$('.chip', el).forEach((c) => c.addEventListener('click', () => { sel = c.dataset.tipo; $$('.chip', el).forEach((z) => z.classList.toggle('on', z === c)); }));
      $('#df', el).addEventListener('submit', (e) => {
        e.preventDefault();
        const f = e.target;
        const vals = { tipo: sel, fecha: f.fecha.value, nota: f.nota.value.trim() };
        if (!vals.fecha) return;
        if (isNew) { if (yearOf(vals.fecha) !== year) year = yearOf(vals.fecha); Y().oscuridad.push({ id: uid(), ...vals }); }
        else Object.assign(x, vals);
        closeSheet(); commit(); toast('Registro guardado');
      });
      const del = $('#del', el);
      if (del) del.addEventListener('click', () => {
        if (!confirm('¿Eliminar este registro?')) return;
        const y = Y(); y.oscuridad = y.oscuridad.filter((z) => z.id !== x.id);
        closeSheet(); commit();
      });
    });
  }

  // ----- Luz -----
  const dots = (n) => `<span class="dots">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  function viewLuz() {
    const y = Y();
    const fel = yearList(y.felicidad, 'fecha').sort(byDateDesc('fecha'));
    const dar = yearList(y.dar, 'fecha').sort(byDateDesc('fecha'));
    const dec = yearList(y.decisiones, 'fecha').sort(byDateDesc('fecha'));
    const seg = `<div class="seg">
      <button data-f="felicidad" class="${luzFilter === 'felicidad' ? 'active' : ''}">Momentos de felicidad<span class="cnt">${fel.length}</span></button>
      <button data-f="dar" class="${luzFilter === 'dar' ? 'active' : ''}">Dar sin esperar<span class="cnt">${dar.length}</span></button>
      <button data-f="decisiones" class="${luzFilter === 'decisiones' ? 'active' : ''}">Decisiones sin pensar (Asertividad)<span class="cnt">${dec.length}</span></button></div>`;

    if (luzFilter === 'decisiones') {
      return `
        <div class="section-head"><div class="kicker">Luces y sombras ${year}</div><h2>Decisiones sin pensar (Asertividad)</h2>
          <p>Las veces que decidiste en el momento, sin darle vueltas.</p></div>
        ${seg}
        <div class="card"><div class="card-title"><h3>${badge('decision', 'sky')}Por meses</h3><span class="meta">${dec.length} este año</span></div>${monthBars(countByMonth(y.decisiones, 'fecha'), 'sky')}</div>
        <div class="card"><div class="card-title"><h3>Registro</h3></div>
          ${dec.length ? dec.map((m) => `<div class="item" data-id="${m.id}" data-kind="decisiones">${dateBox(m.fecha, m.soloMes)}<div class="body">
            <div class="desc main">${esc(m.texto)}</div>
            ${m.resultado ? `<div class="muted" style="font-size:13px;margin-top:4px">${esc(m.resultado)}</div>` : ''}</div></div>`).join('') : '<div class="empty">Nada registrado todavía.</div>'}
        </div>
        ${fab('addLuz', 'Decisión')}`;
    }

    if (luzFilter === 'felicidad') {
      const tagCount = {};
      fel.forEach((m) => (m.tags || []).forEach((t) => { tagCount[t] = (tagCount[t] || 0) + 1; }));
      const tagsSorted = Object.entries(tagCount).sort((a, b) => b[1] - a[1]).slice(0, 8);
      const maxT = Math.max(1, ...tagsSorted.map((t) => t[1]));
      const wd = Array(7).fill(0); fel.forEach((m) => wd[parseISO(m.fecha).getDay()]++);
      const bestWd = Math.max(...wd);
      const wdLabel = bestWd ? WEEKDAYS[wd.indexOf(bestWd)] : null;
      return `
        <div class="section-head"><div class="kicker">Luces y sombras ${year}</div><h2>Momentos de felicidad</h2>
          <p>Momentos en los que vibras, para encontrar patrones.</p></div>
        ${seg}
        <div class="card"><div class="card-title"><h3>${badge('luz', 'gold')}Cuándo soy más feliz</h3><div style="display:flex;gap:6px"><button class="btn sm" id="addFeliz">${ic('plus')}Añadir</button><button class="btn sm ghost" id="editFeliz">Editar</button></div></div>
          ${y.felizCuando.length ? `<ol class="olist">${y.felizCuando.map((t) => `<li>${esc(t)}</li>`).join('')}</ol>` : '<div class="empty">Escribe las situaciones en las que más vibras.</div>'}
        </div>
        <div class="card"><div class="card-title"><h3>${badge('chart', 'gold')}Patrones de tus momentos</h3></div>
          ${tagsSorted.length ? `<div class="bars-h">${tagsSorted.map(([t, n]) => `<div class="row"><span class="lbl">${esc(t)}</span><span class="track"><i style="width:${(n / maxT) * 100}%"></i></span><span class="val">${n}</span></div>`).join('')}</div>` : '<div class="empty">Etiqueta tus momentos para ver qué se repite.</div>'}
          <div style="margin-top:16px">${monthBars(countByMonth(y.felicidad, 'fecha'), 'gold')}</div>
          ${wdLabel ? `<p class="insight">El día de la semana con más momentos felices es el <b>${wdLabel}</b>.</p>` : ''}
        </div>
        <div class="card"><div class="card-title"><h3>Momentos</h3></div>
          ${fel.length ? fel.map((m) => `<div class="item" data-id="${m.id}" data-kind="felicidad">${dateBox(m.fecha)}<div class="body">
            <div class="desc main">${esc(m.texto)}</div>
            <div class="tags" style="align-items:center">${dots(m.intensidad || 0)}${(m.tags || []).map((t) => `<span class="tag">${esc(t)}</span>`).join('')}</div></div></div>`).join('') : '<div class="empty">Aún no hay momentos registrados.</div>'}
        </div>
        ${fab('addLuz', 'Momento')}`;
    }
    return `
      <div class="section-head"><div class="kicker">Luces y sombras ${year}</div><h2>Dar sin esperar nada</h2>
        <p>Lo que haces por los demás, sin ningún tipo de lucro.</p></div>
      ${seg}
      <div class="card"><div class="card-title"><h3>${badge('dar', 'green')}Por meses</h3><span class="meta">${dar.length} este año</span></div>${monthBars(countByMonth(y.dar, 'fecha'), 'green')}</div>
      <div class="card"><div class="card-title"><h3>Registro</h3></div>
        ${dar.length ? dar.map((m) => `<div class="item" data-id="${m.id}" data-kind="dar">${dateBox(m.fecha, m.soloMes)}<div class="body">
          <div class="desc main">${esc(m.texto)}</div>
          ${m.para ? `<div class="tags"><span class="tag green">Para ${esc(m.para)}</span></div>` : ''}</div></div>`).join('') : '<div class="empty">Nada registrado todavía.</div>'}
      </div>
      ${fab('addLuz', 'Registro')}`;
  }
  function bindLuz(v) {
    const y = Y();
    $$('.seg button', v).forEach((b) => b.addEventListener('click', () => { luzFilter = b.dataset.f; render(); }));
    $('#addLuz', v).addEventListener('click', () => (luzFilter === 'felicidad' ? happySheet(null) : luzFilter === 'decisiones' ? decisionSheet(null) : giveSheet(null)));
    const af = $('#addFeliz', v);
    if (af) af.addEventListener('click', () => openSheet(`
      <h3>Cuándo soy más feliz</h3>
      <form id="faf">
        <label>Nueva situación<textarea name="t" required placeholder="Ej. Cuando viajo a un sitio nuevo con amigos"></textarea></label>
        <div class="sheet-actions"><button type="submit" class="btn primary">Añadir</button></div>
      </form>`, (el) => {
      $('#faf', el).addEventListener('submit', (e) => {
        e.preventDefault();
        const t = e.target.t.value.trim();
        if (!t) return;
        y.felizCuando.push(t);
        closeSheet(); commit(); toast('Añadido');
      });
    }));
    const ef = $('#editFeliz', v);
    if (ef) ef.addEventListener('click', () => openSheet(`
      <h3>Cuándo soy más feliz</h3>
      <form id="ff">
        <label>Una situación por línea<textarea name="t" style="min-height:260px">${esc(y.felizCuando.join('\n'))}</textarea></label>
        <div class="sheet-actions"><button type="submit" class="btn primary">Guardar</button></div>
      </form>`, (el) => {
      $('#ff', el).addEventListener('submit', (e) => {
        e.preventDefault();
        y.felizCuando = e.target.t.value.split('\n').map((x) => x.trim()).filter(Boolean);
        closeSheet(); commit();
      });
    }));
    $$('.item[data-id]', v).forEach((el) => el.addEventListener('click', () => {
      if (el.dataset.kind === 'felicidad') happySheet(y.felicidad.find((x) => x.id === el.dataset.id));
      else if (el.dataset.kind === 'decisiones') decisionSheet(y.decisiones.find((x) => x.id === el.dataset.id));
      else giveSheet(y.dar.find((x) => x.id === el.dataset.id));
    }));
  }
  function allTags() {
    const set = new Set(DEFAULT_TAGS);
    Object.values(state.years).forEach((yy) => (yy.felicidad || []).forEach((m) => (m.tags || []).forEach((t) => set.add(t))));
    return Array.from(set);
  }
  function happySheet(m) {
    const isNew = !m;
    const d = m || { fecha: defaultDate(), texto: '', tags: [], intensidad: 3 };
    let tags = (d.tags || []).slice();
    const chipsHtml = () => allTags().concat(tags.filter((t) => !allTags().includes(t)))
      .map((t) => `<button type="button" class="chip ${tags.includes(t) ? 'on' : ''}" data-tag="${esc(t)}">${esc(t)}</button>`).join('');
    openSheet(`
      <h3>${isNew ? 'Momento de felicidad' : 'Editar momento'}</h3>
      <form id="mf">
        <label>¿Qué pasó?<textarea name="texto" required placeholder="Dónde estabas, con quién, qué sentiste">${esc(d.texto)}</textarea></label>
        <div class="row2">
          <label>Fecha<input type="date" name="fecha" required value="${esc(d.fecha)}" /></label>
          <label>Intensidad<select name="intensidad">${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${n === Number(d.intensidad) ? 'selected' : ''}>${n} de 5</option>`).join('')}</select></label>
        </div>
        <div class="field-label">Etiquetas</div>
        <div class="chips" id="chips">${chipsHtml()}</div>
        <label>Nueva etiqueta<input id="newTag" placeholder="Escribe y pulsa Intro" enterkeyhint="done" /></label>
        <div class="sheet-actions">
          ${isNew ? '' : '<button type="button" class="btn danger" id="del">Eliminar</button>'}
          <button type="submit" class="btn primary">Guardar</button>
        </div>
      </form>`, (el) => {
      const bindChips = () => $$('#chips .chip', el).forEach((c) => c.addEventListener('click', () => {
        const t = c.dataset.tag;
        tags = tags.includes(t) ? tags.filter((x) => x !== t) : tags.concat(t);
        c.classList.toggle('on');
      }));
      bindChips();
      $('#newTag', el).addEventListener('keydown', (e) => {
        if (e.key !== 'Enter') return;
        e.preventDefault();
        const t = e.target.value.trim();
        if (!t) return;
        if (!tags.includes(t)) tags.push(t);
        e.target.value = '';
        $('#chips', el).innerHTML = chipsHtml();
        bindChips();
      });
      $('#mf', el).addEventListener('submit', (e) => {
        e.preventDefault();
        const f = e.target;
        const pendingTag = $('#newTag', el).value.trim();
        if (pendingTag && !tags.includes(pendingTag)) tags.push(pendingTag);
        const vals = { fecha: f.fecha.value, texto: f.texto.value.trim(), intensidad: Number(f.intensidad.value), tags };
        if (!vals.texto || !vals.fecha) return;
        if (isNew) { if (yearOf(vals.fecha) !== year) year = yearOf(vals.fecha); Y().felicidad.push({ id: uid(), ...vals }); }
        else Object.assign(m, vals);
        closeSheet(); commit(); toast('Momento guardado');
      });
      const del = $('#del', el);
      if (del) del.addEventListener('click', () => {
        if (!confirm('¿Eliminar este momento?')) return;
        const y = Y(); y.felicidad = y.felicidad.filter((z) => z.id !== m.id);
        closeSheet(); commit();
      });
    });
  }
  function giveSheet(m) {
    const isNew = !m;
    const d = m || { fecha: defaultDate(), texto: '', para: '' };
    openSheet(`
      <h3>${isNew ? 'Dar sin esperar nada' : 'Editar registro'}</h3>
      <form id="gf">
        <label>¿Qué hiciste?<textarea name="texto" required placeholder="Ej. Ayudé a mi vecino con la mudanza">${esc(d.texto)}</textarea></label>
        <div class="row2">
          <label>Fecha<input type="date" name="fecha" required value="${esc(d.fecha)}" /></label>
          <label>Para quién<input name="para" value="${esc(d.para)}" placeholder="Opcional" /></label>
        </div>
        <label class="inline-check"><input type="checkbox" name="soloMes" ${d.soloMes ? 'checked' : ''} /> Solo sé el mes (sin día exacto)</label>
        <div class="sheet-actions">
          ${isNew ? '' : '<button type="button" class="btn danger" id="del">Eliminar</button>'}
          <button type="submit" class="btn primary">Guardar</button>
        </div>
      </form>`, (el) => {
      $('#gf', el).addEventListener('submit', (e) => {
        e.preventDefault();
        const f = e.target;
        const vals = { fecha: f.fecha.value, texto: f.texto.value.trim(), para: f.para.value.trim(), soloMes: f.soloMes.checked };
        if (!vals.texto || !vals.fecha) return;
        if (isNew) { if (yearOf(vals.fecha) !== year) year = yearOf(vals.fecha); Y().dar.push({ id: uid(), ...vals }); }
        else Object.assign(m, vals);
        closeSheet(); commit(); toast('Registro guardado');
      });
      const del = $('#del', el);
      if (del) del.addEventListener('click', () => {
        if (!confirm('¿Eliminar este registro?')) return;
        const y = Y(); y.dar = y.dar.filter((z) => z.id !== m.id);
        closeSheet(); commit();
      });
    });
  }
  function decisionSheet(m) {
    const isNew = !m;
    const d = m || { fecha: defaultDate(), texto: '', resultado: '' };
    openSheet(`
      <h3>${isNew ? 'Decisión sin pensar (Asertividad)' : 'Editar decisión'}</h3>
      <form id="df">
        <label>¿Qué decidiste?<textarea name="texto" required placeholder="Ej. Dije que sí al viaje sin mirar el calendario">${esc(d.texto)}</textarea></label>
        <label>¿Qué pasó después?<input name="resultado" value="${esc(d.resultado || '')}" placeholder="Opcional" /></label>
        <label>Fecha<input type="date" name="fecha" required value="${esc(d.fecha)}" /></label>
        <label class="inline-check"><input type="checkbox" name="soloMes" ${d.soloMes ? 'checked' : ''} /> Solo sé el mes (sin día exacto)</label>
        <div class="sheet-actions">
          ${isNew ? '' : '<button type="button" class="btn danger" id="del">Eliminar</button>'}
          <button type="submit" class="btn primary">Guardar</button>
        </div>
      </form>`, (el) => {
      $('#df', el).addEventListener('submit', (e) => {
        e.preventDefault();
        const f = e.target;
        const vals = { fecha: f.fecha.value, texto: f.texto.value.trim(), resultado: f.resultado.value.trim(), soloMes: f.soloMes.checked };
        if (!vals.texto || !vals.fecha) return;
        if (isNew) { if (yearOf(vals.fecha) !== year) year = yearOf(vals.fecha); Y().decisiones.push({ id: uid(), ...vals }); }
        else Object.assign(m, vals);
        closeSheet(); commit(); toast('Decisión guardada');
      });
      const del = $('#del', el);
      if (del) del.addEventListener('click', () => {
        if (!confirm('¿Eliminar esta decisión?')) return;
        const y = Y(); y.decisiones = y.decisiones.filter((z) => z.id !== m.id);
        closeSheet(); commit();
      });
    });
  }

  // ---------- Arranque ----------
  (async function boot() {
    try {
      const r = await fetch('/api/me', { credentials: 'same-origin' });
      const { authed } = await r.json();
      if (authed) { showApp(); await loadData(); }
      else showLogin();
    } catch {
      // Sin conexión: si hay copia local, mostrarla
      const cached = localStorage.getItem(CACHE_KEY);
      if (cached) { try { state = JSON.parse(cached); } catch { /* nada */ } showApp(); render(); setSaveState('Sin conexión', true); }
      else showLogin();
    }
  })();
})();
