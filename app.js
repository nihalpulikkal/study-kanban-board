const STORAGE_KEY = "study_kanban_tasks_v1";
const THEME_KEY = "study_kanban_theme_v1";
const STATUS_ORDER = ["todo", "in_progress", "done"];

const taskForm = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const subjectInput = document.getElementById("task-subject");
const priorityInput = document.getElementById("task-priority");
const dueInput = document.getElementById("task-due");
const searchInput = document.getElementById("search-input");
const priorityFilter = document.getElementById("priority-filter");
const themeToggle = document.getElementById("theme-toggle");
const seedBtn = document.getElementById("seed-btn");
const exportBtn = document.getElementById("export-btn");
const progressLabel = document.getElementById("progress-label");
const progressPercent = document.getElementById("progress-percent");
const progressFill = document.getElementById("progress-fill");

let tasks = loadTasks();
let draggedId = null;

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveTasks() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark", isDark);
  themeToggle.textContent = isDark ? "Light Mode" : "Dark Mode";
  localStorage.setItem(THEME_KEY, theme);
}

function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2, 8)}`;
}

function updateProgress() {
  const total = tasks.length;
  const doneCount = tasks.filter((t) => t.status === "done").length;
  const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
  progressLabel.textContent = `${doneCount} of ${total} tasks completed`;
  progressPercent.textContent = `${pct}%`;
  progressFill.style.width = `${pct}%`;
}

function getFilteredTasks() {
  const query = searchInput.value.trim().toLowerCase();
  const priority = priorityFilter.value;
  return tasks.filter((task) => {
    const matchesQuery =
      !query ||
      task.title.toLowerCase().includes(query) ||
      task.subject.toLowerCase().includes(query);
    const matchesPriority = priority === "All" || task.priority === priority;
    return matchesQuery && matchesPriority;
  });
}

function renderBoard() {
  updateProgress();
  const filtered = getFilteredTasks();

  STATUS_ORDER.forEach((status) => {
    const listEl = document.getElementById(`list-${status}`);
    const countEl = document.getElementById(`count-${status}`);
    const colTasks = filtered.filter((t) => t.status === status);
    countEl.textContent = String(colTasks.length);

    if (colTasks.length === 0) {
      listEl.innerHTML = '<div class="empty-col">No tasks here</div>';
      return;
    }

    listEl.innerHTML = colTasks
      .map((task) => {
        const idx = STATUS_ORDER.indexOf(task.status);
        const canMoveLeft = idx > 0;
        const canMoveRight = idx < STATUS_ORDER.length - 1;
        return `
          <article class="task-card" draggable="true" data-id="${escapeHtml(task.id)}">
            <div class="task-top">
              <span class="subject-tag">${escapeHtml(task.subject)}</span>
              <span class="priority-badge priority-${escapeHtml(task.priority)}">${escapeHtml(task.priority)}</span>
            </div>
            <div class="task-title">${escapeHtml(task.title)}</div>
            <div class="task-meta">${task.dueDate ? `Due: ${escapeHtml(task.dueDate)}` : "No due date"}</div>
            <div class="task-actions">
              <div>
                ${
                  canMoveLeft
                    ? `<button type="button" class="btn-secondary" data-move="${escapeHtml(task.id)}" data-dir="-1" aria-label="Move left">&larr;</button>`
                    : ""
                }
                ${
                  canMoveRight
                    ? `<button type="button" class="btn-secondary" data-move="${escapeHtml(task.id)}" data-dir="1" aria-label="Move right">&rarr;</button>`
                    : ""
                }
              </div>
              <button type="button" class="btn-delete" data-delete="${escapeHtml(task.id)}">Delete</button>
            </div>
          </article>
        `;
      })
      .join("");
  });
}

taskForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const title = titleInput.value.trim();
  const subject = subjectInput.value.trim();
  if (!title || !subject) return;

  tasks.unshift({
    id: createId(),
    title,
    subject,
    priority: priorityInput.value,
    dueDate: dueInput.value,
    status: "todo",
  });
  saveTasks();
  taskForm.reset();
  renderBoard();
});

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof HTMLButtonElement)) return;

  if (target.dataset.delete) {
    tasks = tasks.filter((t) => t.id !== target.dataset.delete);
    saveTasks();
    renderBoard();
  } else if (target.dataset.move) {
    const dir = Number(target.dataset.dir);
    const task = tasks.find((t) => t.id === target.dataset.move);
    if (!task) return;
    const nextIdx = STATUS_ORDER.indexOf(task.status) + dir;
    if (nextIdx >= 0 && nextIdx < STATUS_ORDER.length) {
      task.status = STATUS_ORDER[nextIdx];
      saveTasks();
      renderBoard();
    }
  }
});

document.addEventListener("dragstart", (event) => {
  const card = event.target instanceof HTMLElement ? event.target.closest(".task-card") : null;
  if (card) {
    draggedId = card.dataset.id;
  }
});

document.querySelectorAll(".column").forEach((col) => {
  col.addEventListener("dragover", (event) => {
    event.preventDefault();
    col.classList.add("drag-over");
  });
  col.addEventListener("dragleave", () => {
    col.classList.remove("drag-over");
  });
  col.addEventListener("drop", (event) => {
    event.preventDefault();
    col.classList.remove("drag-over");
    const newStatus = col.dataset.status;
    if (!draggedId || !newStatus) return;
    const task = tasks.find((t) => t.id === draggedId);
    if (task) {
      task.status = newStatus;
      saveTasks();
      renderBoard();
    }
    draggedId = null;
  });
});

searchInput.addEventListener("input", renderBoard);
priorityFilter.addEventListener("change", renderBoard);

themeToggle.addEventListener("click", () => {
  const next = document.body.classList.contains("dark") ? "light" : "dark";
  applyTheme(next);
});

seedBtn.addEventListener("click", () => {
  if (tasks.length > 0 && !confirm("Add 3 sample study tasks to your board?")) return;
  tasks.push(
    {
      id: createId(),
      title: "Review Binary Trees & Recursion",
      subject: "DSA",
      priority: "High",
      dueDate: new Date().toISOString().slice(0, 10),
      status: "todo",
    },
    {
      id: createId(),
      title: "Build REST API Integration",
      subject: "Full-Stack",
      priority: "Medium",
      dueDate: "",
      status: "in_progress",
    },
    {
      id: createId(),
      title: "Practice 3 OOP Problems in Java",
      subject: "Java",
      priority: "Low",
      dueDate: "",
      status: "done",
    }
  );
  saveTasks();
  renderBoard();
});

exportBtn.addEventListener("click", () => {
  const blob = new Blob([JSON.stringify(tasks, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "study-tasks.json";
  link.click();
  URL.revokeObjectURL(url);
});

applyTheme(localStorage.getItem(THEME_KEY) || "light");
renderBoard();
