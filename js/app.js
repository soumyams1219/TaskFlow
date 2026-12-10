// ==========================================================================
// TaskFlow — Stage 5 (CRUD + Search/Filter/Sort + localStorage Persistence)
// ==========================================================================

const STORAGE_KEY = "taskflow_tasks_v1";

const DEFAULT_FILTERS = {
  search: "",
  status: "all",
  category: "all",
  priority: "all",
  sortBy: "dueDate"
};

// Single source of truth for all tasks
let tasks = [];
let editingTaskId = null;
let pendingDeleteTaskId = null;
let filterState = { ...DEFAULT_FILTERS };

// DOM References
const toggleFormBtn = document.getElementById("toggle-form-btn");
const formSection = document.getElementById("task-form-section");
const formHeading = document.getElementById("form-heading");
const taskForm = document.getElementById("task-form");
const titleInput = document.getElementById("task-title");
const descriptionInput = document.getElementById("task-description");
const categoryInput = document.getElementById("task-category");
const priorityInput = document.getElementById("task-priority");
const dueDateInput = document.getElementById("task-due-date");
const statusInput = document.getElementById("task-status");
const submitTaskBtn = document.getElementById("submit-task-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

const titleErrorEl = document.getElementById("title-error");
const descriptionErrorEl = document.getElementById("description-error");
const dueDateErrorEl = document.getElementById("due-date-error");

const feedbackBanner = document.getElementById("feedback-banner");
const taskListEl = document.getElementById("task-list");
const emptyStateEl = document.getElementById("empty-state");
const emptyStateMessageEl = document.getElementById("empty-state-message");
const emptyResetBtn = document.getElementById("empty-reset-btn");

const searchInput = document.getElementById("search-input");
const filterStatusInput = document.getElementById("filter-status");
const filterCategoryInput = document.getElementById("filter-category");
const filterPriorityInput = document.getElementById("filter-priority");
const sortByInput = document.getElementById("sort-by");
const resetFiltersBtn = document.getElementById("reset-filters-btn");

const statTotalEl = document.getElementById("stat-total");
const statPendingEl = document.getElementById("stat-pending");
const statInProgressEl = document.getElementById("stat-in-progress");
const statCompletedEl = document.getElementById("stat-completed");


// Dashboard Analytics Elements
const progressRing = document.getElementById("progress-ring");
const completionPercentageEl = document.getElementById("completion-percentage");
const completionCountEl = document.getElementById("completion-count");
const statusChartEl = document.getElementById("status-chart");
const categoryChartEl = document.getElementById("category-chart");

const confirmDialog = document.getElementById("confirm-dialog");
const confirmDialogMessage = document.getElementById("confirm-dialog-message");
const confirmCancelBtn = document.getElementById("confirm-cancel-btn");
const confirmDeleteBtn = document.getElementById("confirm-delete-btn");

const CATEGORY_OPTIONS = ["Work", "Study", "Personal"];
const PRIORITY_OPTIONS = ["Low", "Medium", "High"];
const STATUS_OPTIONS = ["Pending", "In Progress", "Completed"];
const PRIORITY_RANK = { High: 3, Medium: 2, Low: 1 };

// --------------------------------------------------------------------------
// Storage Persistence (JSON serialization & safe error recovery)
// --------------------------------------------------------------------------

function isValidStoredTask(item) {
  if (!item || typeof item !== "object" || Array.isArray(item)) {
    return false;
  }

  return (
    typeof item.id === "string" &&
    item.id.trim().length > 0 &&
    typeof item.title === "string" &&
    item.title.trim().length >= 3 &&
    item.title.trim().length <= 80 &&
    typeof item.dueDate === "string" &&
    /^\d{4}-\d{2}-\d{2}$/.test(item.dueDate) &&
    CATEGORY_OPTIONS.includes(item.category) &&
    PRIORITY_OPTIONS.includes(item.priority) &&
    STATUS_OPTIONS.includes(item.status)
  );
}

function sanitizeStoredTask(item) {
  return {
    id: item.id,
    title: item.title.trim(),
    description:
      typeof item.description === "string" ? item.description.trim().slice(0, 300) : "",
    category: item.category,
    priority: item.priority,
    dueDate: item.dueDate,
    status: item.status
  };
}

function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      return { tasks: [], warning: null };
    }

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return {
        tasks: [],
        warning: "Stored task data had an invalid format. Starting with an empty list."
      };
    }

    const validTasks = parsed.filter(isValidStoredTask).map(sanitizeStoredTask);
    if (validTasks.length < parsed.length) {
      return {
        tasks: validTasks,
        warning: "Some corrupted task entries in browser storage were skipped."
      };
    }

    return { tasks: validTasks, warning: null };
  } catch (error) {
    return {
      tasks: [],
      warning: "Could not read saved tasks from browser storage. Starting fresh."
    };
  }
}

function saveTasks(taskList) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(taskList));
    return true;
  } catch (error) {
    return false;
  }
}

function persistAndNotify(successMessage) {
  const saved = saveTasks(tasks);
  if (saved) {
    showFeedback(successMessage, "success");
  } else {
    showFeedback(
      "Updated on screen, but failed to save changes to browser storage.",
      "error"
    );
  }
}

// --------------------------------------------------------------------------
// Helpers: ID Generation, Validation & Feedback
// --------------------------------------------------------------------------

function createTaskId() {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `task-${crypto.randomUUID()}`;
  }
  return `task-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
}

function setFieldError(inputEl, errorEl, message) {
  errorEl.textContent = message;
  inputEl.classList.toggle("input-invalid", Boolean(message));
  inputEl.setAttribute("aria-invalid", message ? "true" : "false");
}

function clearValidationErrors() {
  setFieldError(titleInput, titleErrorEl, "");
  setFieldError(descriptionInput, descriptionErrorEl, "");
  setFieldError(dueDateInput, dueDateErrorEl, "");
}

function validateTaskInput({ title, description, dueDate }) {
  clearValidationErrors();
  let firstInvalidInput = null;

  if (title.length === 0) {
    setFieldError(titleInput, titleErrorEl, "Title is required and cannot be blank.");
    firstInvalidInput = firstInvalidInput || titleInput;
  } else if (title.length < 3 || title.length > 80) {
    setFieldError(titleInput, titleErrorEl, "Title must be between 3 and 80 characters.");
    firstInvalidInput = firstInvalidInput || titleInput;
  }

  if (description.length > 300) {
    setFieldError(
      descriptionInput,
      descriptionErrorEl,
      "Description cannot exceed 300 characters."
    );
    firstInvalidInput = firstInvalidInput || descriptionInput;
  }

  if (!dueDate) {
    setFieldError(dueDateInput, dueDateErrorEl, "Please choose a due date.");
    firstInvalidInput = firstInvalidInput || dueDateInput;
  }

  if (firstInvalidInput) {
    firstInvalidInput.focus();
    return false;
  }

  return true;
}

function showFeedback(message, type = "success") {
  feedbackBanner.textContent = message;
  feedbackBanner.dataset.type = type;
  feedbackBanner.setAttribute("role", type === "error" ? "alert" : "status");
  feedbackBanner.hidden = false;
}

// --------------------------------------------------------------------------
// Derived Logic: Overdue Detection, Search, Filter & Sort
// --------------------------------------------------------------------------

function getLocalTodayDateString() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function isTaskOverdue(task) {
  return (
    Boolean(task.dueDate) &&
    task.status !== "Completed" &&
    task.dueDate < getLocalTodayDateString()
  );
}

function sortTasks(taskList, sortBy) {
  const copy = [...taskList];

  copy.sort((a, b) => {
    if (sortBy === "priority") {
      const priorityDiff = PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
      return priorityDiff !== 0 ? priorityDiff : a.dueDate.localeCompare(b.dueDate);
    }

    const dateDiff = a.dueDate.localeCompare(b.dueDate);
    return dateDiff !== 0 ? dateDiff : PRIORITY_RANK[b.priority] - PRIORITY_RANK[a.priority];
  });

  return copy;
}

function getVisibleTasks(allTasks, filters) {
  const query = filters.search.trim().toLowerCase();

  const filtered = allTasks.filter((task) => {
    const matchesSearch =
      query === "" ||
      task.title.toLowerCase().includes(query) ||
      (task.description || "").toLowerCase().includes(query);

    const matchesStatus =
      filters.status === "all" || task.status === filters.status;

    const matchesCategory =
      filters.category === "all" || task.category === filters.category;

    const matchesPriority =
      filters.priority === "all" || task.priority === filters.priority;

    return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
  });

  return sortTasks(filtered, filters.sortBy);
}

// --------------------------------------------------------------------------
// Safe DOM Rendering (uses textContent, never unsafe innerHTML)
// --------------------------------------------------------------------------

function createBadge(text, extraClass = "") {
  const badge = document.createElement("span");
  badge.className = extraClass ? `badge ${extraClass}` : "badge";
  badge.textContent = text;
  return badge;
}

function createTaskCard(task) {
  const overdue = isTaskOverdue(task);
  const card = document.createElement("article");
  card.className = overdue ? "task-card is-overdue" : "task-card";
  card.dataset.id = task.id;

  const header = document.createElement("div");
  header.className = "task-card-header";

  const titleEl = document.createElement("h3");
  titleEl.className = "task-title";
  titleEl.textContent = task.title;
  header.appendChild(titleEl);

  if (overdue) {
    header.appendChild(createBadge("Overdue", "badge-overdue"));
  }

  const meta = document.createElement("div");
  meta.className = "task-meta";
  meta.appendChild(
    createBadge(task.priority, `badge-priority-${task.priority.toLowerCase()}`)
  );
  meta.appendChild(createBadge(task.category));
  meta.appendChild(createBadge(task.status));

  card.appendChild(header);
  card.appendChild(meta);

  if (task.description) {
    const descEl = document.createElement("p");
    descEl.className = "task-description";
    descEl.textContent = task.description;
    card.appendChild(descEl);
  }

  const dueEl = document.createElement("p");
  dueEl.className = "task-due";
  dueEl.textContent = `Due: ${task.dueDate}`;
  card.appendChild(dueEl);

  const footer = document.createElement("div");
  footer.className = "task-card-footer";

  const statusGroup = document.createElement("div");
  statusGroup.className = "task-status-group";

  const statusSelectId = `status-${task.id}`;
  const statusLabel = document.createElement("label");
  statusLabel.htmlFor = statusSelectId;
  statusLabel.textContent = "Status:";

  const statusSelect = document.createElement("select");
  statusSelect.id = statusSelectId;
  statusSelect.className = "task-status-select";
  statusSelect.dataset.action = "status";
  statusSelect.dataset.id = task.id;

  STATUS_OPTIONS.forEach((statusOption) => {
    const optionEl = document.createElement("option");
    optionEl.value = statusOption;
    optionEl.textContent = statusOption;
    optionEl.selected = statusOption === task.status;
    statusSelect.appendChild(optionEl);
  });

  statusGroup.appendChild(statusLabel);
  statusGroup.appendChild(statusSelect);

  const actions = document.createElement("div");
  actions.className = "task-actions";

  const editBtn = document.createElement("button");
  editBtn.type = "button";
  editBtn.className = "btn btn-secondary";
  editBtn.dataset.action = "edit";
  editBtn.dataset.id = task.id;
  editBtn.setAttribute("aria-label", `Edit ${task.title}`);
  editBtn.textContent = "Edit";

  const deleteBtn = document.createElement("button");
  deleteBtn.type = "button";
  deleteBtn.className = "btn btn-danger";
  deleteBtn.dataset.action = "delete";
  deleteBtn.dataset.id = task.id;
  deleteBtn.setAttribute("aria-label", `Delete ${task.title}`);
  deleteBtn.textContent = "Delete";

  actions.appendChild(editBtn);
  actions.appendChild(deleteBtn);

  footer.appendChild(statusGroup);
  footer.appendChild(actions);
  card.appendChild(footer);

  return card;
}

function renderSummaryCounts() {
  const total = tasks.length;
  const pending = tasks.filter((task) => task.status === "Pending").length;
  const inProgress = tasks.filter((task) => task.status === "In Progress").length;
  const completed = tasks.filter((task) => task.status === "Completed").length;

  statTotalEl.textContent = String(total);
  statPendingEl.textContent = String(pending);
  statInProgressEl.textContent = String(inProgress);
  statCompletedEl.textContent = String(completed);
}

function renderCompletionProgress() {
  const total = tasks.length;
  const completed = tasks.filter(
    (task) => task.status === "Completed"
  ).length;

  const percentage = total === 0
    ? 0
    : Math.round((completed / total) * 100);

  completionPercentageEl.textContent = `${percentage}%`;
  completionCountEl.textContent = `${completed} / ${total}`;

  progressRing.style.background =
    `conic-gradient(#22c55e ${percentage}%, #334155 ${percentage}% 100%)`;

  progressRing.setAttribute(
    "aria-label",
    `${percentage}% of tasks completed`
  );
}

function createChartRow(label, count, total, color, filterType) {
  const percentage = total === 0
    ? 0
    : Math.round((count / total) * 100);

  const button = document.createElement("button");
  button.type = "button";
  button.className = "chart-bar-item";
  button.dataset.filterType = filterType;
  button.dataset.filterValue = label;

  button.setAttribute(
    "aria-label",
    `Filter ${label}: ${count} tasks, ${percentage} percent`
  );

  const value = document.createElement("span");
  value.className = "chart-bar-value";
  value.textContent = String(count);

  const track = document.createElement("span");
  track.className = "chart-bar-track";

  const fill = document.createElement("span");
  fill.className = "chart-bar-fill";

  fill.style.height =
    `${count === 0 ? 0 : Math.max(percentage, 5)}%`;

  fill.style.backgroundColor = color;

  track.appendChild(fill);

  const name = document.createElement("span");
  name.className = "chart-bar-label";
  name.textContent = label;

  button.append(value, track, name);

  return button;
}

function renderDashboardCharts() {
  const total = tasks.length;

  const statusConfig = [
    { label: "Pending", color: "#f59e0b" },
    { label: "In Progress", color: "#38bdf8" },
    { label: "Completed", color: "#22c55e" }
  ];

  const categoryConfig = [
    { label: "Work", color: "#818cf8" },
    { label: "Study", color: "#38bdf8" },
    { label: "Personal", color: "#34d399" }
  ];

  statusChartEl.replaceChildren();
  categoryChartEl.replaceChildren();

  statusConfig.forEach(({ label, color }) => {
    const count = tasks.filter(
      (task) => task.status === label
    ).length;

    statusChartEl.appendChild(
      createChartRow(label, count, total, color, "status")
    );
  });

  categoryConfig.forEach(({ label, color }) => {
    const count = tasks.filter(
      (task) => task.category === label
    ).length;

    categoryChartEl.appendChild(
      createChartRow(label, count, total, color, "category")
    );
  });

  renderCompletionProgress();
}

function renderTasks() {
  const visibleTasks = getVisibleTasks(tasks, filterState);
  taskListEl.replaceChildren();

  if (tasks.length === 0) {
    emptyStateEl.hidden = false;
    emptyStateMessageEl.textContent =
      "No tasks yet. Use the form above to add your first task.";
    emptyResetBtn.hidden = true;
  } else if (visibleTasks.length === 0) {
    emptyStateEl.hidden = false;
    emptyStateMessageEl.textContent =
      "No tasks match your current search or filters.";
    emptyResetBtn.hidden = false;
  } else {
    emptyStateEl.hidden = true;
    emptyResetBtn.hidden = true;
    visibleTasks.forEach((task) => {
      taskListEl.appendChild(createTaskCard(task));
    });
  }

  renderSummaryCounts();
  renderDashboardCharts();
}

// --------------------------------------------------------------------------
// CRUD Operations & Event Handlers
// --------------------------------------------------------------------------

function resetFormMode() {
  editingTaskId = null;
  taskForm.reset();
  clearValidationErrors();
  formHeading.textContent = "Add New Task";
  submitTaskBtn.textContent = "Save Task";
}

function addTask(taskData) {
  const newTask = {
    id: createTaskId(),
    ...taskData
  };

  tasks.push(newTask);
  resetFormMode();
  renderTasks();
  persistAndNotify(`Task "${newTask.title}" added.`);
}

function updateTask(taskId, updatedData) {
  tasks = tasks.map((task) =>
    task.id === taskId ? { ...task, ...updatedData } : task
  );

  resetFormMode();
  renderTasks();
  persistAndNotify(`Task "${updatedData.title}" updated.`);
}

function startEditTask(taskId) {
  const taskToEdit = tasks.find((task) => task.id === taskId);
  if (!taskToEdit) {
    return;
  }

  editingTaskId = taskToEdit.id;
  formSection.hidden = false;
  toggleFormBtn.setAttribute("aria-expanded", "true");

  titleInput.value = taskToEdit.title;
  descriptionInput.value = taskToEdit.description;
  categoryInput.value = taskToEdit.category;
  priorityInput.value = taskToEdit.priority;
  dueDateInput.value = taskToEdit.dueDate;
  statusInput.value = taskToEdit.status;

  clearValidationErrors();
  formHeading.textContent = "Edit Task";
  submitTaskBtn.textContent = "Update Task";
  titleInput.focus();
}

function updateTaskStatus(taskId, newStatus) {
  const targetTask = tasks.find((task) => task.id === taskId);
  if (!targetTask || !STATUS_OPTIONS.includes(newStatus)) {
    return;
  }

  tasks = tasks.map((task) =>
    task.id === taskId ? { ...task, status: newStatus } : task
  );

  renderTasks();
  persistAndNotify(`Task "${targetTask.title}" moved to ${newStatus}.`);
}

function openDeleteDialog(taskId) {
  const taskToDelete = tasks.find((task) => task.id === taskId);
  if (!taskToDelete) {
    return;
  }

  pendingDeleteTaskId = taskId;
  confirmDialogMessage.textContent = `Are you sure you want to delete "${taskToDelete.title}"? This action cannot be undone.`;

  if (typeof confirmDialog.showModal === "function") {
    confirmDialog.showModal();
  } else if (window.confirm(confirmDialogMessage.textContent)) {
    confirmDeleteTask();
  }
}

function closeDeleteDialog() {
  pendingDeleteTaskId = null;
  if (confirmDialog.open) {
    confirmDialog.close();
  }
}

function confirmDeleteTask() {
  if (!pendingDeleteTaskId) {
    return;
  }

  const deletedTask = tasks.find((task) => task.id === pendingDeleteTaskId);
  tasks = tasks.filter((task) => task.id !== pendingDeleteTaskId);

  if (editingTaskId === pendingDeleteTaskId) {
    resetFormMode();
  }

  closeDeleteDialog();
  renderTasks();

  if (deletedTask) {
    persistAndNotify(`Task "${deletedTask.title}" deleted.`);
  }
}

function handleFormSubmit(event) {
  event.preventDefault();

  const taskData = {
    title: titleInput.value.trim(),
    description: descriptionInput.value.trim(),
    category: categoryInput.value,
    priority: priorityInput.value,
    dueDate: dueDateInput.value,
    status: statusInput.value
  };

  if (!validateTaskInput(taskData)) {
    return;
  }

  if (editingTaskId !== null) {
    updateTask(editingTaskId, taskData);
  } else {
    addTask(taskData);
  }
}

function handleCancelForm() {
  resetFormMode();
}

function handleToggleForm() {
  const willHide = !formSection.hidden;
  formSection.hidden = willHide;
  toggleFormBtn.setAttribute("aria-expanded", String(!willHide));
  if (!willHide) {
    titleInput.focus();
  }
}

function handleTaskListClick(event) {
  const button = event.target.closest("button[data-action]");
  if (!button) {
    return;
  }

  const { action, id } = button.dataset;
  if (action === "edit") {
    startEditTask(id);
  } else if (action === "delete") {
    openDeleteDialog(id);
  }
}

function handleTaskListChange(event) {
  const select = event.target.closest("select[data-action='status']");
  if (!select) {
    return;
  }

  updateTaskStatus(select.dataset.id, select.value);
}

function handleChartClick(event) {
  const button = event.target.closest(".chart-bar-item");

  if (!button) {
    return;
  }

  const { filterType, filterValue } = button.dataset;

  if (filterType === "status") {
    filterStatusInput.value = filterValue;
  } else if (filterType === "category") {
    filterCategoryInput.value = filterValue;
  } else {
    return;
  }

  handleFilterChange();

  document.getElementById("tasks-heading")?.scrollIntoView({
    behavior: "smooth",
    block: "start"
  });
}

function handleFilterChange() {
  filterState = {
    search: searchInput.value,
    status: filterStatusInput.value,
    category: filterCategoryInput.value,
    priority: filterPriorityInput.value,
    sortBy: sortByInput.value
  };
  renderTasks();
}

function resetFilters() {
  filterState = { ...DEFAULT_FILTERS };
  searchInput.value = DEFAULT_FILTERS.search;
  filterStatusInput.value = DEFAULT_FILTERS.status;
  filterCategoryInput.value = DEFAULT_FILTERS.category;
  filterPriorityInput.value = DEFAULT_FILTERS.priority;
  sortByInput.value = DEFAULT_FILTERS.sortBy;
  renderTasks();
}

taskForm.addEventListener("submit", handleFormSubmit);
cancelEditBtn.addEventListener("click", handleCancelForm);
toggleFormBtn.addEventListener("click", handleToggleForm);
taskListEl.addEventListener("click", handleTaskListClick);
taskListEl.addEventListener("change", handleTaskListChange);
// Interactive Dashboard Charts
statusChartEl.addEventListener("click", handleChartClick);
categoryChartEl.addEventListener("click", handleChartClick);
searchInput.addEventListener("input", handleFilterChange);
filterStatusInput.addEventListener("change", handleFilterChange);
filterCategoryInput.addEventListener("change", handleFilterChange);
filterPriorityInput.addEventListener("change", handleFilterChange);
sortByInput.addEventListener("change", handleFilterChange);
resetFiltersBtn.addEventListener("click", resetFilters);
emptyResetBtn.addEventListener("click", resetFilters);

confirmCancelBtn.addEventListener("click", closeDeleteDialog);
confirmDeleteBtn.addEventListener("click", confirmDeleteTask);
confirmDialog.addEventListener("cancel", () => {
  pendingDeleteTaskId = null;
});

function initApp() {
  const { tasks: loadedTasks, warning } = loadTasks();
  tasks = loadedTasks;
  renderTasks();

  if (warning) {
    showFeedback(warning, "error");
  }
}

// Initial startup
initApp();
