import * as Manager from "./taskManager.js";
import * as UI from "./ui.js";
import { loadTheme, saveTheme } from "./storage.js";

let currentView = "overview";

const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");
const resetFiltersBtn = document.getElementById("resetFiltersBtn");
const taskForm = document.getElementById("taskForm");
const taskModal = document.getElementById("taskModal");
const tasksTableBody = document.getElementById("tasksTableBody");
const sidebar = document.getElementById("sidebar");
const darkModeSwitch = document.getElementById("darkModeSwitch");
const darkModeLabel = document.getElementById("darkModeLabel");

function applyTheme(theme) {
  const isDark = theme === "dark";
  document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");

  if (darkModeSwitch) {
    darkModeSwitch.checked = isDark;
  }

  if (darkModeLabel) {
    darkModeLabel.textContent = isDark ? "Light Mode" : "Dark Mode";
  }
}

function renderApp() {
  UI.setActiveView(currentView);
  UI.renderMetrics(Manager.getDashboardMetrics());
  UI.renderSidebarCounts(Manager.getSidebarCounts());

  const filteredTasks = Manager.filterTasks({
    view: currentView,
    search: searchInput ? searchInput.value : "",
    status: statusFilter ? statusFilter.value : "all",
    priority: priorityFilter ? priorityFilter.value : "all"
  });

  UI.renderTasksTable(filteredTasks);
}

// تطبيق الثيم المحفوظ فوراً
applyTheme(loadTheme());

if (darkModeSwitch) {
  darkModeSwitch.addEventListener("change", () => {
    const nextTheme = darkModeSwitch.checked ? "dark" : "light";
    applyTheme(nextTheme);
    saveTheme(nextTheme);
  });
}

// التنقل بين الأقسام في السايدبار
document.querySelectorAll("[data-view]").forEach((btn) => {
  btn.addEventListener("click", () => {
    currentView = btn.dataset.view;
    if (sidebar) sidebar.classList.remove("open");
    renderApp();
  });
});

// فتح قائمة الموبايل
const sidebarToggleBtn = document.getElementById("sidebarToggleBtn");
if (sidebarToggleBtn && sidebar) {
  sidebarToggleBtn.addEventListener("click", () => {
    sidebar.classList.toggle("open");
  });
}

// أزرار إضافة مهمة (+ New Task و + Quick Add Task)
["openNewTaskModalBtn", "quickAddTaskBtn"].forEach((btnId) => {
  const btn = document.getElementById(btnId);
  if (btn) {
    btn.addEventListener("click", () => UI.openTaskModal(null));
  }
});

// إغلاق المودال
["closeTaskModalBtn", "cancelTaskModalBtn"].forEach((btnId) => {
  const btn = document.getElementById(btnId);
  if (btn) {
    btn.addEventListener("click", UI.closeTaskModal);
  }
});

if (taskModal) {
  taskModal.addEventListener("click", (e) => {
    if (e.target === taskModal) {
      UI.closeTaskModal();
    }
  });
}

// حفظ إضافة أو تعديل مهمة
if (taskForm) {
  taskForm.addEventListener("submit", (e) => {
    e.preventDefault();

    const id = document.getElementById("taskId").value;
    const payload = {
      title: document.getElementById("taskTitle").value,
      description: document.getElementById("taskDescription").value,
      status: document.getElementById("taskStatus").value,
      priority: document.getElementById("taskPriority").value,
      dueDate: document.getElementById("taskDueDate").value,
      important: document.getElementById("taskImportant").checked
    };

    if (!payload.title.trim()) return;

    if (id) {
      Manager.updateTask(id, payload);
    } else {
      Manager.addTask(payload);
    }

    UI.closeTaskModal();
    renderApp();
  });
}

// أحداث الجدول (إكمال / تعديل / حذف)
if (tasksTableBody) {
  tasksTableBody.addEventListener("click", (e) => {
    const actionBtn = e.target.closest("[data-action]");
    if (!actionBtn) return;

    const { action, id } = actionBtn.dataset;
    if (!id) return;

    if (action === "toggle-complete") {
      const task = Manager.getTaskById(id);
      if (!task) return;
      const nextStatus = task.status === "completed" ? "pending" : "completed";
      Manager.updateTask(id, { status: nextStatus });
      renderApp();
    } else if (action === "edit") {
      const task = Manager.getTaskById(id);
      if (task) UI.openTaskModal(task);
    } else if (action === "delete") {
      if (window.confirm("Are you sure you want to delete this task?")) {
        Manager.deleteTask(id);
        renderApp();
      }
    }
  });
}

// البحث والفلترة وإعادة الضبط
if (searchInput) searchInput.addEventListener("input", renderApp);
if (statusFilter) statusFilter.addEventListener("change", renderApp);
if (priorityFilter) priorityFilter.addEventListener("change", renderApp);

if (resetFiltersBtn) {
  resetFiltersBtn.addEventListener("click", () => {
    if (searchInput) searchInput.value = "";
    if (statusFilter) statusFilter.value = "all";
    if (priorityFilter) priorityFilter.value = "all";
    renderApp();
  });
}

// تشغيل أولي
renderApp();