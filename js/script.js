// ====== Utilities & State ======
const STORAGE_KEY = "todo-list-data-v1";

let state = {
  items: [], // { id, title, due, completed, createdAt }
  filter: "all", // all | pending | completed
};

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ====== DOM Elements ======
const form = $("#todoForm");
const taskInput = $("#taskInput");
const dateInput = $("#dateInput");
const taskError = $("#taskError");
const dateError = $("#dateError");

const filterSelect = $("#filterSelect");
const applyFilterBtn = $("#applyFilterBtn");
const clearAllBtn = $("#clearAllBtn");
const tbody = $("#todoBody");

// ====== Load / Save ======
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]");
    if (Array.isArray(saved)) {
      state.items = saved;
    }
  } catch (e) {
    console.warn("Gagal load localStorage:", e);
  }
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.items));
}

// ====== Rendering ======
function render() {
  // Filter items
  const filtered = state.items.filter((it) => {
    if (state.filter === "pending") return !it.completed;
    if (state.filter === "completed") return it.completed;
    return true; // all
  });

  // Clear tbody
  tbody.innerHTML = "";

  if (filtered.length === 0) {
    const tr = document.createElement("tr");
    tr.className = "empty";
    tr.innerHTML = `<td colspan="4">No task found</td>`;
    tbody.appendChild(tr);
    return;
  }

  for (const item of filtered) {
    const tr = document.createElement("tr");

    // Task
    const tdTask = document.createElement("td");
    tdTask.textContent = item.title;

    // Due
    const tdDue = document.createElement("td");
    tdDue.textContent = formatDateForDisplay(item.due);

    // Status
    const tdStatus = document.createElement("td");
    tdStatus.className = "status";
    tdStatus.innerHTML = `<span class="badge ${
      item.completed ? "completed" : "pending"
    }">
      ${item.completed ? "Completed" : "Pending"}
    </span>`;

    // Actions
    const tdActions = document.createElement("td");
    tdActions.className = "actions-col";
    const actions = document.createElement("div");
    actions.className = "row-actions";

    const toggleBtn = document.createElement("button");
    toggleBtn.className = "btn small icon complete";
    toggleBtn.title = "Toggle status";
    toggleBtn.textContent = item.completed ? " Pending" : "Compled";
    toggleBtn.addEventListener("click", () => toggleComplete(item.id));

    const delBtn = document.createElement("button");
    delBtn.className = "btn small icon delete";
    delBtn.title = "Hapus";
    delBtn.textContent = "Delete";
    delBtn.addEventListener("click", () => deleteItem(item.id));

    actions.appendChild(toggleBtn);
    actions.appendChild(delBtn);
    tdActions.appendChild(actions);

    tr.appendChild(tdTask);
    tr.appendChild(tdDue);
    tr.appendChild(tdStatus);
    tr.appendChild(tdActions);

    tbody.appendChild(tr);
  }
}

// ====== Helpers ======
function createId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

function isValidDateStr(value) {
  // Accept yyyy-mm-dd from <input type="date">
  if (!value) return false;
  const d = new Date(value);
  return !Number.isNaN(d.getTime());
}

function formatDateForDisplay(value) {
  // Input is yyyy-mm-dd -> output dd/mm/yyyy
  if (!value) return "-";
  const [y, m, d] = value.split("-");
  return `${d}/${m}/${y}`;
}

function clearErrors() {
  taskError.classList.add("hidden");
  dateError.classList.add("hidden");
}

// ====== Actions ======
function addItem(title, due) {
  state.items.push({
    id: createId(),
    title: title.trim(),
    due,
    completed: false,
    createdAt: Date.now(),
  });
  save();
  render();
}

function toggleComplete(id) {
  const item = state.items.find((x) => x.id === id);
  if (!item) return;
  item.completed = !item.completed;
  save();
  render();
}

function deleteItem(id) {
  state.items = state.items.filter((x) => x.id !== id);
  save();
  render();
}

function clearAll() {
  if (state.items.length === 0) return;
  if (!confirm("Yakin ingin menghapus semua tugas?")) return;
  state.items = [];
  save();
  render();
}

function applyFilter() {
  state.filter = filterSelect.value;
  render();
}

// ====== Events ======
form.addEventListener("submit", (e) => {
  e.preventDefault();
  clearErrors();

  const title = taskInput.value;
  const due = dateInput.value;

  // Validate
  let valid = true;
  if (!title || title.trim().length === 0) {
    taskError.classList.remove("hidden");
    valid = false;
  }
  if (!isValidDateStr(due)) {
    dateError.classList.remove("hidden");
    valid = false;
  }

  if (!valid) return;

  addItem(title, due);
  taskInput.value = "";
  dateInput.value = "";
  taskInput.focus();
});

taskInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    e.preventDefault();
    form.requestSubmit();
  }
});

applyFilterBtn.addEventListener("click", applyFilter);
filterSelect.addEventListener("change", applyFilter);
clearAllBtn.addEventListener("click", clearAll);

// ====== Init ======
load();
render();
