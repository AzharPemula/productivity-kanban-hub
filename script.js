const STATUS_ORDER = ['todo', 'progress', 'review', 'done'];

const DEFAULT_TASKS = [
  { id: 1, title: 'Rancang skema REST API Auth & JWT', priority: 'High', status: 'done' },
  { id: 2, title: 'Bangun komponen tabel dashboard responsif', priority: 'Medium', status: 'review' },
  { id: 3, title: 'Optimasi query database & indexing', priority: 'High', status: 'progress' },
  { id: 4, title: 'Tambahkan unit test validasi input form', priority: 'Low', status: 'todo' },
  { id: 5, title: 'Deploy build terbaru ke GitHub Pages', priority: 'Medium', status: 'todo' },
];

let tasks = JSON.parse(localStorage.getItem('azhar_kanban_tasks') || 'null') || DEFAULT_TASKS;
let priorityFilter = 'all';
let draggedId = null;

function saveTasks() {
  localStorage.setItem('azhar_kanban_tasks', JSON.stringify(tasks));
}

function renderBoard() {
  STATUS_ORDER.forEach(status => {
    const colEl = document.getElementById(`col-${status}`);
    const countEl = document.getElementById(`count-${status}`);
    const filtered = tasks.filter(t => t.status === status && (priorityFilter === 'all' || t.priority === priorityFilter));
    countEl.textContent = String(filtered.length);

    colEl.innerHTML = filtered.map(t => {
      const idx = STATUS_ORDER.indexOf(t.status);
      return `
        <article class="task-card" draggable="true" data-id="${t.id}">
          <div class="task-card-top">
            <span class="badge badge-${t.priority}">${t.priority}</span>
            <button class="del-btn" onclick="deleteTask(${t.id})">Hapus</button>
          </div>
          <h3>${t.title}</h3>
          <div class="card-controls">
            <div class="move-btns">
              ${idx > 0 ? `<button class="mini-btn" onclick="moveTask(${t.id}, -1)" title="Geser kiri">&larr;</button>` : ''}
              ${idx < STATUS_ORDER.length - 1 ? `<button class="mini-btn" onclick="moveTask(${t.id}, 1)" title="Geser kanan">&rarr;</button>` : ''}
            </div>
            <span style="font-size:0.72rem;color:#826e5e;">Seret / Geser</span>
          </div>
        </article>
      `;
    }).join('');
  });

  document.querySelectorAll('.task-card').forEach(card => {
    card.addEventListener('dragstart', () => {
      draggedId = Number(card.dataset.id);
    });
  });
}

window.moveTask = function(id, dir) {
  const t = tasks.find(item => item.id === id);
  if (!t) return;
  const nextIdx = STATUS_ORDER.indexOf(t.status) + dir;
  if (nextIdx >= 0 && nextIdx < STATUS_ORDER.length) {
    t.status = STATUS_ORDER[nextIdx];
    saveTasks();
    renderBoard();
  }
};

window.deleteTask = function(id) {
  tasks = tasks.filter(t => t.id !== id);
  saveTasks();
  renderBoard();
};

document.querySelectorAll('.kanban-col').forEach(col => {
  col.addEventListener('dragover', (e) => {
    e.preventDefault();
    col.classList.add('drag-over');
  });
  col.addEventListener('dragleave', () => col.classList.remove('drag-over'));
  col.addEventListener('drop', () => {
    col.classList.remove('drag-over');
    if (draggedId === null) return;
    const t = tasks.find(item => item.id === draggedId);
    if (t) {
      t.status = col.dataset.status;
      saveTasks();
      renderBoard();
    }
    draggedId = null;
  });
});

document.getElementById('addTaskForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const title = document.getElementById('taskTitleInput').value.trim();
  const priority = document.getElementById('taskPriorityInput').value;
  const status = document.getElementById('taskStatusInput').value;
  if (!title) return;

  tasks.unshift({ id: Date.now(), title, priority, status });
  document.getElementById('taskTitleInput').value = '';
  saveTasks();
  renderBoard();
});

document.getElementById('priorityFilter').addEventListener('change', (e) => {
  priorityFilter = e.target.value;
  renderBoard();
});

document.getElementById('resetBoardBtn').addEventListener('click', () => {
  tasks = JSON.parse(JSON.stringify(DEFAULT_TASKS));
  saveTasks();
  renderBoard();
});

renderBoard();
