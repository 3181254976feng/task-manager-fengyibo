const listEl = document.getElementById('task-list');
const emptyTip = document.getElementById('empty-tip');
const titleInput = document.getElementById('task-title');
const prioritySelect = document.getElementById('task-priority');
const addBtn = document.getElementById('add-btn');
const filterBtns = document.querySelectorAll('.filter-btn');

let currentFilter = '全部';

async function fetchTasks() {
  const params = currentFilter === '全部' ? '' : `?priority=${encodeURIComponent(currentFilter)}`;
  const res = await fetch(`/api/tasks${params}`);
  if (!res.ok) {
    console.error('加载任务失败', res.status);
    return;
  }
  const tasks = await res.json();
  render(tasks);
}

function render(tasks) {
  listEl.innerHTML = '';
  emptyTip.hidden = tasks.length > 0;

  tasks.forEach((task) => {
    const li = document.createElement('li');
    li.className = `task-item${task.completed ? ' completed' : ''}`;

    const main = document.createElement('div');
    main.className = 'task-main';

    const title = document.createElement('span');
    title.className = 'task-title';
    title.textContent = task.title;

    const meta = document.createElement('div');
    meta.className = 'task-meta';

    const badge = document.createElement('span');
    badge.className = `badge ${task.priority}`;
    badge.textContent = task.priority;

    const status = document.createElement('span');
    status.className = 'status-text';
    status.textContent = task.completed ? '已完成' : '未完成';

    meta.appendChild(badge);
    meta.appendChild(status);
    main.appendChild(title);
    main.appendChild(meta);

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const toggleBtn = document.createElement('button');
    toggleBtn.className = 'btn toggle';
    toggleBtn.textContent = task.completed ? '标为未完成' : '标为完成';
    toggleBtn.addEventListener('click', () => toggleTask(task));

    const delBtn = document.createElement('button');
    delBtn.className = 'btn danger';
    delBtn.textContent = '删除';
    delBtn.addEventListener('click', () => deleteTask(task.id));

    actions.appendChild(toggleBtn);
    actions.appendChild(delBtn);

    li.appendChild(main);
    li.appendChild(actions);
    listEl.appendChild(li);
  });
}

async function addTask() {
  const title = titleInput.value.trim();
  if (!title) {
    alert('请输入任务内容');
    return;
  }
  const priority = prioritySelect.value;

  const res = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, priority }),
  });

  if (!res.ok) {
    alert('添加失败，请稍后重试');
    return;
  }

  titleInput.value = '';
  await fetchTasks();
}

async function toggleTask(task) {
  const res = await fetch(`/api/tasks/${task.id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ completed: !task.completed }),
  });
  if (!res.ok) {
    alert('更新失败，请稍后重试');
    return;
  }
  await fetchTasks();
}

async function deleteTask(id) {
  if (!confirm('确定删除这条任务吗？')) return;
  const res = await fetch(`/api/tasks/${id}`, { method: 'DELETE' });
  if (!res.ok) {
    alert('删除失败，请稍后重试');
    return;
  }
  await fetchTasks();
}

addBtn.addEventListener('click', addTask);
titleInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addTask();
});

filterBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    filterBtns.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    fetchTasks();
  });
});

fetchTasks();
