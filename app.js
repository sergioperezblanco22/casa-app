// ============================================================================
// CONFIGURACIÓN SUPABASE  -->  RELLENA con tus datos de Supabase
// ============================================================================
const SUPABASE_URL = 'https://inuydfcbrrlpkbwfgkss.supabase.co';        // ej: https://inuydfcbrrlpkbwfgkss.supabase.co
const SUPABASE_ANON_KEY = 'sb_publishable_kusNPeAavN5thEMqRTCJdQ_p_Il49Mq';        // ej: eyJhbG...

let sb;  // cliente de Supabase (evitamos el nombre 'supabase' para no chocar con el CDN)
try {
  sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
} catch (err) {
  console.error('Error inicializando Supabase:', err);
  document.body.insertAdjacentHTML('afterbegin', `
    <div style="padding:20px;background:#fee2e2;color:#991b1b;border-radius:12px;max-width:600px;margin:30px auto;font-family:system-ui;">
      <strong>⚠️ Supabase no está configurado.</strong><br>
      Edita <code>app.js</code> y pon tu <code>SUPABASE_URL</code> y <code>SUPABASE_ANON_KEY</code>.<br>
      <small>Abre la consola (F12 → Consola) para ver el error detallado.</small>
    </div>
  `);
}

// ---------- Utilidades DOM ----------
const $ = s => document.querySelector(s);
const $$ = s => Array.from(document.querySelectorAll(s));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

// ---------- Navegación de vistas ----------
function showView(id) {
  $$('.view').forEach(v => v.classList.remove('active'));
  $(id).classList.add('active');
  const viewKey = id.replace('#', '').replace('View', '');
  $$('.bottom-nav button').forEach(b => b.classList.toggle('active', b.dataset.view === viewKey));
}
$$('.bottom-nav button').forEach(b => b.onclick = () => showView('#' + b.dataset.view + 'View'));

function showAuth()  { $('#authScreen').classList.add('active');  $('#app').classList.remove('active'); }
function showApp()   { $('#authScreen').classList.remove('active'); $('#app').classList.add('active'); showView('#homeView'); }

// ---------- Autenticación ----------
async function initAuth() {
  const { data: { session } } = await sb.auth.getSession();
  if (session) {
    currentUser = session.user;
    await loadProfile(currentUser.id);
    showApp();
  } else {
    showAuth();
  }

  sb.auth.onAuthStateChange(async (event, session) => {
    if (session) {
      currentUser = session.user;
      await loadProfile(currentUser.id);
      showApp();
    } else {
      currentUser = null;
      currentProfile = null;
      showAuth();
    }
  });
}

async function loadProfile(uid) {
  const { data } = await sb.from('profiles').select('*').eq('id', uid).maybeSingle();
  currentProfile = data;
  $('#userLine').textContent = `Sesión: ${data?.name || currentUser.email}`;
}

// --- Login / Registro ---
$('#authForm').onsubmit = async (e) => {
  e.preventDefault();
  const email = $('#authEmail').value.trim();
  const password = $('#authPassword').value;
  const name = $('#authName').value.trim() || email;
  const isRegister = $('#authForm').dataset.mode === 'register';

  try {
    if (isRegister) {
      const { error } = await sb.auth.signUp({
        email, password,
        options: { data: { name, avatar_emoji: '🙂' } }
      });
      if (error) throw error;
      alert('Cuenta creada. Ahora inicia sesión.');
      $('#switchAuth').click();
    } else {
      const { error } = await sb.auth.signInWithPassword({ email, password });
      if (error) throw error;
    }
  } catch (err) {
    alert(err.message || 'Error al iniciar sesión');
  }
};

$('#switchAuth').onclick = () => {
  const isReg = $('#authForm').dataset.mode === 'register';
  $('#authForm').dataset.mode = isReg ? 'login' : 'register';
  $('#authTitle').textContent = isReg ? 'Iniciar sesión' : 'Crear cuenta';
  $('#authBtn').textContent = isReg ? 'Entrar' : 'Crear cuenta';
  $('#switchAuth').textContent = isReg ? '¿No tienes cuenta? Regístrate' : '¿Ya tienes cuenta? Entra';
  $('#registerNameField').style.display = isReg ? 'none' : 'block';
};

$('#logoutBtn').onclick = async () => {
  await sb.auth.signOut();
};

// ---------- Helpers de base de datos ----------
async function fetchTable(table) {
  const { data, error } = await sb.from(table).select('*').order('created_at', { ascending: false });
  if (error) console.error(error);
  return data || [];
}
async function insertRow(table, row) {
  const { data, error } = await sb.from(table).insert([row]).select().single();
  if (error) throw error;
  return data;
}
async function updateRow(table, id, row) {
  const { error } = await sb.from(table).update(row).eq('id', id);
  if (error) throw error;
}
async function deleteRow(table, id) {
  const { error } = await sb.from(table).delete().eq('id', id);
  if (error) throw error;
}

// ---------- Tareas ----------
async function loadTasks() {
  const rows = await fetchTable('tasks');
  const list = $('#tasksList');
  list.innerHTML = '';
  const pending = rows.filter(t => !t.done);
  $('#pendingCount').textContent = pending.length;

  rows.forEach(t => {
    const el = document.createElement('div');
    el.className = 'item';
    el.innerHTML = `
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
        <input type="checkbox" data-task="${t.id}" ${t.done ? 'checked' : ''}>
        <span style="text-decoration:${t.done ? 'line-through' : 'none'}">${esc(t.name)}</span>
        ${t.due ? `<small style="margin-left:8px;color:#737a75">· ${t.due}</small>` : ''}
      </label>
      <button class="text-btn danger" data-del-task="${t.id}" style="padding:4px 8px;font-size:12px;">Eliminar</button>
    `;
    list.appendChild(el);
  });

  $('#taskPreview').innerHTML = pending.slice(0, 4).map(t =>
    `<div class="item"><div class="item-main"><b>${esc(t.name)}</b><small>${t.due ? '· ' + t.due : ''}</small></div><span class="pill">Pendiente</span></div>`
  ).join('') || 'No hay tareas pendientes. ¡Todo al día!';

  $$('[data-task]').forEach(cb => cb.onchange = async () => {
    await updateRow('tasks', cb.dataset.task, { done: cb.checked });
    loadTasks();
  });
  $$('[data-del-task]').forEach(btn => btn.onclick = async () => {
    if (confirm('¿Eliminar tarea?')) {
      await deleteRow('tasks', btn.dataset.delTask);
      loadTasks();
    }
  });
}

$('#addTaskBtn').onclick = () => { $('#taskName').value = ''; $('#taskDue').value = ''; $('#taskDialog').showModal(); };
$('#taskDialog').onsubmit = async (e) => {
  e.preventDefault();
  const name = $('#taskName').value.trim();
  const due = $('#taskDue').value || null;
  if (!name) return;
  await insertRow('tasks', { name, owner: currentProfile?.id, due, created_by: currentUser.id, done: false });
  $('#taskDialog').close();
  loadTasks();
};

// ---------- Compra ----------
async function loadShopping() {
  const rows = await fetchTable('shopping');
  const list = $('#shoppingList');
  list.innerHTML = '';
  rows.forEach(t => {
    const el = document.createElement('div');
    el.className = 'item';
    el.innerHTML = `
      <label style="display:flex;align-items:center;gap:8px;cursor:pointer;">
        <input type="checkbox" data-shop="${t.id}" ${t.done ? 'checked' : ''}>
        <span style="text-decoration:${t.done ? 'line-through' : 'none'}">${esc(t.name)}</span>
      </label>
      <button class="text-btn danger" data-del-shop="${t.id}" style="padding:4px 8px;font-size:12px;">×</button>
    `;
    list.appendChild(el);
  });
  $$('[data-shop]').forEach(cb => cb.onchange = async () => {
    await updateRow('shopping', cb.dataset.shop, { done: cb.checked });
    loadShopping();
  });
  $$('[data-del-shop]').forEach(btn => btn.onclick = async () => {
    await deleteRow('shopping', btn.dataset.delShop);
    loadShopping();
  });
}

$('#addShopBtn').onclick = () => { $('#shopName').value = ''; $('#shopDialog').showModal(); };
$('#shopDialog').onsubmit = async (e) => {
  e.preventDefault();
  const name = $('#shopName').value.trim();
  if (!name) return;
  await insertRow('shopping', { name, by: currentProfile?.id, done: false, created_by: currentUser.id });
  $('#shopDialog').close();
  loadShopping();
};

// ---------- Calendario ----------
function initCalendar() {
  calendar = new FullCalendar.Calendar($('#calendar'), {
    initialView: 'dayGridMonth',
    locale: 'es',
    headerToolbar: { left: 'prev,next today', center: 'title', right: 'dayGridMonth,timeGridWeek,listWeek' },
    height: 'auto',
    events: async (info, success) => {
      const rows = await fetchTable('events');
      success(rows.map(r => ({
        id: r.id,
        title: r.title,
        start: r.start,
        end: r.end,
        allDay: r.all_day,
        backgroundColor: r.owner === currentProfile?.id ? '#286a4c' : '#7a817c',
        borderColor: r.owner === currentProfile?.id ? '#286a4c' : '#7a817c'
      })));
    },
    eventClick: (info) => {
      if (confirm('¿Eliminar este evento del calendario familiar?')) {
        deleteRow('events', info.event.id).then(() => calendar.refetchEvents());
      }
    }
  });
  calendar.render();
}

async function loadUpcoming() {
  const rows = await fetchTable('events');
  const today = new Date().toISOString().slice(0, 10);
  const upcoming = rows.filter(e => e.start >= today).sort((a, b) => a.start.localeCompare(b.start)).slice(0, 3);
  $('#upcoming').innerHTML = upcoming.map(e =>
    `<div class="item"><div class="item-main"><b>${esc(e.title)}</b><small>${new Date(e.start).toLocaleDateString('es-ES')}</small></div></div>`
  ).join('') || 'Todavía no hay eventos.';
}

$('#addEventBtn').onclick = () => {
  $('#evTitle').value = ''; $('#evDate').value = ''; $('#evTime').value = ''; $('#evAllDay').checked = false;
  $('#eventDialog').showModal();
};
$('#eventDialog').onsubmit = async (e) => {
  e.preventDefault();
  const title = $('#evTitle').value.trim();
  const date = $('#evDate').value;
  const time = $('#evTime').value;
  const allDay = $('#evAllDay').checked;
  if (!title || !date) return alert('Título y fecha son obligatorios');

  const start = allDay ? date + 'T00:00:00' : date + 'T' + time + ':00';
  const end = allDay ? null : (time ? date + 'T' + time + ':00' : null);

  await insertRow('events', { title, start, end, owner: currentProfile?.id, all_day: allDay, created_by: currentUser.id });
  $('#eventDialog').close();
  calendar.refetchEvents();
  loadUpcoming();
};

// ---------- Gastos ----------
async function loadExpenses() {
  const rows = await fetchTable('expenses');
  const total = rows.reduce((s, x) => s + Number(x.amount || 0), 0);
  $('#expenseTotal').textContent = total.toLocaleString('es-ES', { style: 'currency', currency: 'EUR' });
  const list = $('#expensesList');
  list.innerHTML = '';
  rows.forEach(x => {
    const el = document.createElement('div');
    el.className = 'item';
    el.innerHTML = `
      <div class="item-main"><b>${esc(x.name)}</b> <small style="color:#737a75">· ${Number(x.amount).toFixed(2)} € · ${x.category}</small></div>
      <button class="text-btn danger" data-del-expense="${x.id}" style="padding:4px 8px;font-size:12px;">×</button>
    `;
    list.appendChild(el);
  });
  $$('[data-del-expense]').forEach(btn => btn.onclick = async () => {
    await deleteRow('expenses', btn.dataset.delExpense);
    loadExpenses();
  });
}

$('#addExpenseBtn').onclick = () => { $('#expName').value = ''; $('#expAmount').value = ''; $('#expenseDialog').showModal(); };
$('#expenseDialog').onsubmit = async (e) => {
  e.preventDefault();
  const name = $('#expName').value.trim();
  const amount = Number($('#expAmount').value);
  const category = $('#expCategory').value;
  if (!name || !amount || amount <= 0) return alert('Revisa concepto e importe');
  await insertRow('expenses', { name, amount, category, by: currentProfile?.id, date: new Date().toISOString().slice(0, 10), created_by: currentUser.id });
  $('#expenseDialog').close();
  loadExpenses();
};

// ---------- Tablón ----------
async function loadNotes() {
  const rows = await fetchTable('notes');
  const list = $('#notesList');
  list.innerHTML = '';
  rows.forEach(x => {
    const el = document.createElement('div');
    el.className = 'item';
    el.innerHTML = `
      <div class="item-main"><b>${esc(x.text)}</b><small>${x.by ? '· compartido' : ''}</small></div>
      <button class="text-btn danger" data-del-note="${x.id}" style="padding:4px 8px;font-size:12px;">×</button>
    `;
    list.appendChild(el);
  });
  $$('[data-del-note]').forEach(btn => btn.onclick = async () => {
    await deleteRow('notes', btn.dataset.delNote);
    loadNotes();
  });
}

$('#addNoteBtn').onclick = () => { $('#noteText').value = ''; $('#noteDialog').showModal(); };
$('#noteDialog').onsubmit = async (e) => {
  e.preventDefault();
  const text = $('#noteText').value.trim();
  if (!text) return;
  await insertRow('notes', { text, by: currentProfile?.id, created_by: currentUser.id });
  $('#noteDialog').close();
  loadNotes();
};

// ---------- Menú ----------
async function loadMenu() {
  const rows = await fetchTable('menu');
  const days = ['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
  const html = days.map(d => {
    const row = rows.find(r => r.day === d);
    return `
      <div class="day-row">
        <b>${d}</b>
        <input data-menu="${d}" value="${esc(row?.meal || '')}" placeholder="Comida / cena">
      </div>
    `;
  }).join('');
  $('#menuList').innerHTML = html + '<div style="padding:12px"></div>';
  $$('[data-menu]').forEach(inp => inp.onchange = async () => {
    const d = inp.dataset.menu;
    const meal = inp.value;
    const existing = rows.find(r => r.day === d);
    if (existing) {
      await updateRow('menu', existing.id, { meal, updated_by: currentUser.id });
    } else {
      await insertRow('menu', { day: d, meal, updated_by: currentUser.id });
    }
  });
}

$('#saveMenuBtn').onclick = loadMenu;

// ---------- Inicialización ----------
initAuth();
initCalendar();
loadTasks();
loadShopping();
loadUpcoming();
loadExpenses();
loadNotes();
loadMenu();

// Reescuchar cambios en tiempo real de Supabase
sb.channel('casa-changes')
  .on('postgres_changes', { event: '*', schema: 'public' }, () => {
    loadTasks();
    loadShopping();
    loadUpcoming();
    loadExpenses();
    loadNotes();
    loadMenu();
    if (calendar) calendar.refetchEvents();
  })
  .subscribe();