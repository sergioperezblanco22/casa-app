const KEY='casa-v1-local';
const emptyData={person:'Yo',tasks:[],shopping:[],events:[],expenses:[],notes:[],menu:{}};
let data;try{data={...emptyData,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{data={...emptyData}}
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function save(){localStorage.setItem(KEY,JSON.stringify(data));render()}
function dateLabel(v){if(!v)return '';return new Date(v+'T12:00:00').toLocaleDateString('es-ES',{day:'numeric',month:'short'})}
function render(){
 $('#greeting').textContent='¡Hola, '+data.person+'!';
 $('#todayLine').textContent=new Date().toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
 const pending=data.tasks.filter(x=>!x.done);
 $('#pendingCount').textContent=pending.length;
 $('#taskPreview').innerHTML=pending.slice(0,4).map(x=>`<div class="item"><div class="item-main"><b>${esc(x.name)}</b><small>${esc(x.owner)}${x.due?' · '+dateLabel(x.due):''}</small></div><span class="pill">Pendiente</span></div>`).join('')||'No hay tareas pendientes. ¡Todo al día!';
 const upcoming=data.events.filter(x=>x.date>=new Date().toISOString().slice(0,10)).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,3);
 $('#upcoming').innerHTML=upcoming.map(x=>`<div class="item"><div class="item-main"><b>${esc(x.name)}</b><small>${dateLabel(x.date)}${x.time?' · '+esc(x.time):''} · ${esc(x.owner)}</small></div></div>`).join('')||'Todavía no hay eventos.';
 $('#whoBtn').textContent=data.person==='Mamá'?'👩':data.person==='Papá'?'👨':'🙂';
}
function openSection(tab){
 const titles={agenda:'Agenda',tasks:'Tareas',shopping:'Lista de la compra',expenses:'Gastos',board:'Tablón familiar',menu:'Menú semanal',more:'Más opciones'};
 $('#dialogTitle').textContent=titles[tab]||'CASA';
 const body=$('#sectionBody'); let html='';
 if(tab==='tasks'){
 html=`<div class="field"><label>Nueva tarea</label><input id="taskName" placeholder="Ej. Poner lavadora"></div><div class="field"><label>Responsable</label><select id="taskOwner">${owners()}</select></div><div class="field"><label>Fecha (opcional)</label><input id="taskDue" type="date"></div><button class="primary" id="addTask">Añadir tarea</button><h3>Lista de tareas</h3>${data.tasks.map((x,i)=>`<div class="item"><input type="checkbox" data-task="${i}" ${x.done?'checked':''}><div class="item-main"><b>${esc(x.name)}</b><small>${esc(x.owner)}${x.due?' · '+dateLabel(x.due):''}</small></div><button class="text-btn danger" data-del-task="${i}">Eliminar</button></div>`).join('')||'<p class="muted">Todavía no hay tareas.</p>'}`;
 } else if(tab==='shopping'){
 html=`<div class="field"><label>Añadir producto</label><input id="shopName" placeholder="Ej. Leche"></div><button class="primary" id="addShop">Añadir a la compra</button><h3>Productos</h3>${data.shopping.map((x,i)=>`<div class="item"><input type="checkbox" data-shop="${i}" ${x.done?'checked':''}><div class="item-main"><b>${esc(x.name)}</b><small>Añadido por ${esc(x.by)}</small></div><button class="text-btn danger" data-del-shop="${i}">×</button></div>`).join('')||'<p class="muted">La lista está vacía.</p>'}`;
 } else if(tab==='agenda'){
 html=`<div class="field"><label>Evento o cita</label><input id="eventName" placeholder="Ej. Médico"></div><div class="field"><label>Fecha</label><input id="eventDate" type="date"></div><div class="field"><label>Hora (opcional)</label><input id="eventTime" type="time"></div><div class="field"><label>Para quién</label><select id="eventOwner">${owners(true)}</select></div><button class="primary" id="addEvent">Guardar evento</button><h3>Próximos eventos</h3>${data.events.slice().sort((a,b)=>a.date.localeCompare(b.date)).map((x,i)=>`<div class="item"><div class="item-main"><b>${esc(x.name)}</b><small>${dateLabel(x.date)} ${esc(x.time||'')} · ${esc(x.owner)}</small></div><button class="text-btn danger" data-del-event="${i}">×</button></div>`).join('')||'<p class="muted">No hay eventos.</p>'}`;
 } else if(tab==='expenses'){
 const total=data.expenses.reduce((s,x)=>s+Number(x.amount),0);
 html=`<div class="money">${total.toLocaleString('es-ES',{style:'currency',currency:'EUR'})}</div><p class="muted">Total registrado en este dispositivo</p><div class="field"><label>Concepto</label><input id="expenseName" placeholder="Ej. Supermercado"></div><div class="field"><label>Importe (€)</label><input id="expenseAmount" type="number" min="0.01" step="0.01" placeholder="0,00"></div><div class="field"><label>Categoría</label><select id="expenseCategory"><option>Alimentación</option><option>Hogar</option><option>Recibos</option><option>Transporte</option><option>Otros</option></select></div><button class="primary" id="addExpense">Registrar gasto</button><h3>Movimientos</h3>${data.expenses.map((x,i)=>`<div class="item"><div class="item-main"><b>${esc(x.name)} · ${Number(x.amount).toFixed(2)} €</b><small>${esc(x.category)} · ${esc(x.by)} · ${dateLabel(x.date)}</small></div><button class="text-btn danger" data-del-expense="${i}">×</button></div>`).join('')||'<p class="muted">Todavía no hay gastos.</p>'}`;
 } else if(tab==='board'){
 html=`<div class="field"><label>Nuevo aviso o nota</label><textarea id="noteText" rows="3" placeholder="Escribe algo para la familia..."></textarea></div><button class="primary" id="addNote">Publicar aviso</button><h3>Avisos</h3>${data.notes.map((x,i)=>`<div class="item"><div class="item-main"><b>${esc(x.text)}</b><small>${esc(x.by)} · ${dateLabel(x.date)}</small></div><button class="text-btn danger" data-del-note="${i}">×</button></div>`).join('')||'<p class="muted">No hay avisos publicados.</p>'}`;
 } else if(tab==='menu'){
 const days=['Lunes','Martes','Miércoles','Jueves','Viernes','Sábado','Domingo'];
 html=`<p class="muted">Anota qué vais a comer cada día. Se guarda en este dispositivo.</p>${days.map(d=>`<div class="field"><label>${d}</label><input data-menu="${d}" value="${esc(data.menu[d]||'')}" placeholder="Comida / cena"></div>`).join('')}<button class="primary" id="saveMenu">Guardar menú</button>`;
 } else {
 html=`<h3>Otras opciones</h3><p class="muted">En próximas versiones: documentos de casa, mantenimiento y ajustes de recordatorios.</p><button class="secondary full" id="exportData">Exportar copia de seguridad</button><p class="muted">La copia incluye la información guardada en este navegador.</p>`;
 }
 body.innerHTML=html; $('#sectionDialog').showModal();
 $('#addTask')?.addEventListener('click',()=>{let name=$('#taskName').value.trim();if(!name)return;data.tasks.push({name,owner:$('#taskOwner').value,due:$('#taskDue').value,done:false});save();openSection('tasks')});
 $('#addShop')?.addEventListener('click',()=>{let name=$('#shopName').value.trim();if(!name)return;data.shopping.push({name,by:data.person,done:false});save();openSection('shopping')});
 $('#addEvent')?.addEventListener('click',()=>{let name=$('#eventName').value.trim(),date=$('#eventDate').value;if(!name||!date)return alert('Añade el nombre y la fecha.');data.events.push({name,date,time:$('#eventTime').value,owner:$('#eventOwner').value});save();openSection('agenda')});
 $('#addExpense')?.addEventListener('click',()=>{let name=$('#expenseName').value.trim(),amount=Number($('#expenseAmount').value);if(!name||!amount||amount<=0)return alert('Revisa el concepto y el importe.');data.expenses.unshift({name,amount,category:$('#expenseCategory').value,by:data.person,date:new Date().toISOString().slice(0,10)});save();openSection('expenses')});
 $('#addNote')?.addEventListener('click',()=>{let text=$('#noteText').value.trim();if(!text)return;data.notes.unshift({text,by:data.person,date:new Date().toISOString().slice(0,10)});save();openSection('board')});
 $('#saveMenu')?.addEventListener('click',()=>{document.querySelectorAll('[data-menu]').forEach(x=>data.menu[x.dataset.menu]=x.value);save();alert('Menú guardado.')});
 body.querySelectorAll('[data-task]').forEach(x=>x.addEventListener('change',()=>{data.tasks[+x.dataset.task].done=x.checked;save();openSection('tasks')}));
 body.querySelectorAll('[data-shop]').forEach(x=>x.addEventListener('change',()=>{data.shopping[+x.dataset.shop].done=x.checked;save();openSection('shopping')}));
 for(const [attr,key,tabName] of [['data-del-task','tasks','tasks'],['data-del-shop','shopping','shopping'],['data-del-event','events','agenda'],['data-del-expense','expenses','expenses'],['data-del-note','notes','board']]){
 body.querySelectorAll('['+attr+']').forEach(x=>x.addEventListener('click',()=>{data[key].splice(+x.getAttribute(attr),1);save();openSection(tabName)}));
 }
 $('#exportData')?.addEventListener('click',()=>{const blob=new Blob([JSON.stringify(data,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='casa-copia-seguridad.json';a.click();URL.revokeObjectURL(a.href)});
}
function owners(all=false){return (all?['Todos','Mamá','Papá','Yo']:['Mamá','Papá','Yo']).map(x=>`<option>${x}</option>`).join('')}
document.querySelectorAll('[data-tab]').forEach(b=>b.addEventListener('click',()=>{let t=b.dataset.tab;if(t==='home')return;if(t==='more')t='more';openSection(t)}));
$('#whoBtn').addEventListener('click',()=>$('#personDialog').showModal());
document.querySelectorAll('[data-person]').forEach(b=>b.addEventListener('click',()=>{data.person=b.dataset.person;save();$('#personDialog').close()}));
render();
if('serviceWorker' in navigator && location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});
