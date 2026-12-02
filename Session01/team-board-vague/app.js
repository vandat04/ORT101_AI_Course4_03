const form = document.getElementById('task-form');
const input = document.getElementById('task-input');
const prioritySelect = document.getElementById('priority-select');

let tasks = [
  { id: 1, title: 'Set up project repo', priority: 'high', status: 'done' },
  { id: 2, title: 'Design board layout', priority: 'medium', status: 'doing' },
  { id: 3, title: 'Write README', priority: 'low', status: 'todo' }
];

const STATUSES = ['todo', 'doing', 'done'];

function render() {
  for (const status of STATUSES) {
    const listEl = document.getElementById(`list-${status}`);
    const countEl = document.getElementById(`count-${status}`);
    const filtered = tasks.filter((t) => t.status === status);
    countEl.textContent = String(filtered.length);
    listEl.innerHTML = '';

    for (const task of filtered) {
      const card = document.createElement('div');
      card.className = 'task-card';

      const title = document.createElement('div');
      title.className = 'task-title';
      title.textContent = task.title;

      const meta = document.createElement('div');
      meta.className = 'task-meta';

      const badge = document.createElement('span');
      badge.className = `badge badge-${task.priority}`;
      badge.textContent = task.priority;

      const actions = document.createElement('div');
      actions.className = 'actions';

      const idx = STATUSES.indexOf(task.status);
      if (idx > 0) {
        const prevBtn = document.createElement('button');
        prevBtn.type = 'button';
        prevBtn.textContent = '←';
        prevBtn.title = 'Move left';
        prevBtn.onclick = () => moveTask(task.id, STATUSES[idx - 1]);
        actions.appendChild(prevBtn);
      }
      if (idx < STATUSES.length - 1) {
        const nextBtn = document.createElement('button');
        nextBtn.type = 'button';
        nextBtn.textContent = '→';
        nextBtn.title = 'Move right';
        nextBtn.onclick = () => moveTask(task.id, STATUSES[idx + 1]);
        actions.appendChild(nextBtn);
      }

      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.textContent = '✕';
      delBtn.title = 'Delete';
      delBtn.onclick = () => deleteTask(task.id);
      actions.appendChild(delBtn);

      meta.appendChild(badge);
      meta.appendChild(actions);
      card.appendChild(title);
      card.appendChild(meta);
      listEl.appendChild(card);
    }
  }
}

function moveTask(id, newStatus) {
  tasks = tasks.map((t) => (t.id === id ? { ...t, status: newStatus } : t));
  render();
}

function deleteTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  render();
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const title = input.value.trim();
  if (!title) return;
  tasks.push({
    id: Date.now(),
    title,
    priority: prioritySelect.value,
    status: 'todo'
  });
  input.value = '';
  render();
});

render();
