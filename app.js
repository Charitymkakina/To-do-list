/* ---------- localStorage keys ---------- */
const LS_TASKS = 'sage_todo_tasks_v1';
const LS_NOTE = 'sage_note_of_day_v1';
const LS_FOCUS = 'sage_focus_v1';
const LS_REMEMBER = 'sage_remember_v1';

/* ---------- element refs (assigned after DOM ready) ---------- */
let taskInput, addBtn, taskList;
let noteOfDay, saveNote, clearNote;
let focusInput, saveFocus, clearFocus;
let rememberInput, saveRemember, clearRemember;

/* ---------- helpers ---------- */
function saveTasks(tasks){
  localStorage.setItem(LS_TASKS, JSON.stringify(tasks));
}
function loadTasks(){
  const raw = localStorage.getItem(LS_TASKS);
  return raw ? JSON.parse(raw) : [];
}

/* escape to avoid injection if user pastes HTML */
function escapeHtml(str = ''){
  return String(str).replace(/[&<>"']/g, m => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[m]));
}

/* ---------- render ---------- */
function renderTasks(){
  const tasks = loadTasks();
  taskList.innerHTML = '';
  tasks.forEach((t, idx) => {
    const li = document.createElement('li');
    li.className = 'task' + (t.completed ? ' completed' : '');
    li.dataset.index = idx;

    li.innerHTML = `
      <div class="left">
        <div class="check ${t.completed ? 'checked' : ''}" data-action="toggle">${t.completed ? '✓' : ''}</div>
        <span class="text">${escapeHtml(t.text)}</span>
      </div>
      <div class="actions">
        <button class="icon" data-action="edit">✎</button>
        <button class="icon" data-action="delete">🗑</button>
      </div>
    `;
    taskList.appendChild(li);
  });
}

/* ---------- actions ---------- */
function addTask(){
  const text = taskInput.value.trim();
  if(!text) return;
  const tasks = loadTasks();
  tasks.push({ text, completed:false });
  saveTasks(tasks);
  taskInput.value = '';
  renderTasks();
}

function toggleTask(index){
  const tasks = loadTasks();
  if(tasks[index]){
    tasks[index].completed = !tasks[index].completed;
    saveTasks(tasks);
    renderTasks();
  }
}

function deleteTask(index){
  const tasks = loadTasks();
  tasks.splice(index,1);
  saveTasks(tasks);
  renderTasks();
}

function editTask(index){
  const tasks = loadTasks();
  const current = tasks[index];
  if(!current) return;
  const newText = prompt('Edit task:', current.text);
  if(newText === null) return; // cancelled
  tasks[index].text = newText.trim();
  saveTasks(tasks);
  renderTasks();
}

/* ---------- notes/focus/remember ---------- */
function saveNoteOfDay(){
  localStorage.setItem(LS_NOTE, noteOfDay.value);
  flashButton(saveNote);
}
function loadNoteOfDay(){
  noteOfDay.value = localStorage.getItem(LS_NOTE) || '';
}
function clearNoteOfDay(){
  noteOfDay.value = '';
  localStorage.removeItem(LS_NOTE);
  flashButton(clearNote);
}

function saveFocusFn(){
  localStorage.setItem(LS_FOCUS, focusInput.value);
  flashButton(saveFocus);
}
function loadFocusFn(){
  focusInput.value = localStorage.getItem(LS_FOCUS) || '';
}
function clearFocusFn(){
  focusInput.value = '';
  localStorage.removeItem(LS_FOCUS);
  flashButton(clearFocus);
}

function saveRememberFn(){
  localStorage.setItem(LS_REMEMBER, rememberInput.value);
  flashButton(saveRemember);
}
function loadRememberFn(){
  rememberInput.value = localStorage.getItem(LS_REMEMBER) || '';
}
function clearRememberFn(){
  rememberInput.value = '';
  localStorage.removeItem(LS_REMEMBER);
  flashButton(clearRemember);
}

/* small button flash effect */
function flashButton(btn){
  if(!btn) return;
  const original = btn.style.transform;
  btn.style.transform = 'translateY(-2px)';
  setTimeout(()=> btn.style.transform = original, 180);
}

/* ---------- events (delegate) ---------- */
function attachTaskListHandler(){
  taskList.addEventListener('click', e => {
    const action = e.target.dataset.action;
    const li = e.target.closest('li.task');
    if(!li) return;
    const idx = Number(li.dataset.index);
    if(action === 'toggle') toggleTask(idx);
    else if(action === 'delete') deleteTask(idx);
    else if(action === 'edit') editTask(idx);
    else {
      // if clicked on text area, toggle complete
      if(e.target.classList.contains('text')) toggleTask(idx);
    }
  });
}

/* ---------- init ---------- */
document.addEventListener('DOMContentLoaded', () => {
  // assign element refs
  taskInput = document.getElementById('taskInput');
  addBtn = document.getElementById('addBtn');
  taskList = document.getElementById('taskList');

  noteOfDay = document.getElementById('noteOfDay');
  saveNote = document.getElementById('saveNote');
  clearNote = document.getElementById('clearNote');

  focusInput = document.getElementById('focusInput');
  saveFocus = document.getElementById('saveFocus');
  clearFocus = document.getElementById('clearFocus');

  rememberInput = document.getElementById('rememberInput');
  saveRemember = document.getElementById('saveRemember');
  clearRemember = document.getElementById('clearRemember');

  // wire up events
  addBtn.addEventListener('click', addTask);
  taskInput.addEventListener('keydown', e => { if(e.key === 'Enter') addTask(); });

  attachTaskListHandler();

  saveNote.addEventListener('click', saveNoteOfDay);
  clearNote.addEventListener('click', clearNoteOfDay);

  saveFocus.addEventListener('click', saveFocusFn);
  clearFocus.addEventListener('click', clearFocusFn);

  saveRemember.addEventListener('click', saveRememberFn);
  clearRemember.addEventListener('click', clearRememberFn);

  // initial load
  renderTasks();
  loadNoteOfDay();
  loadFocusFn();
  loadRememberFn();
});
