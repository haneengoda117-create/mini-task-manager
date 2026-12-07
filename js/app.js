import * as Manager from "./taskManager.js";
import * as UI from "./ui.js";

let activeView = "overview";

const modal = document.getElementById("taskModal");
const form = document.getElementById("taskForm");
const searchInput = document.getElementById("searchInput");
const statusFilter = document.getElementById("statusFilter");
const priorityFilter = document.getElementById("priorityFilter");

function refresh() {
  const items = Manager.queryTasks({
    view: activeView,
    search: searchInput.value,
    status: statusFilter.value,
    priority: priorityFilter.value
  });

  UI.renderTasks(items);
  UI.renderMetricsAndSidebar(Manager.getSummaryCounts());

  const showOverviewCards = activeView === "overview";
  document.getElementById("heroBanner").classList.toggle("hidden", !showOverviewCards);
  document.getElementById("metricsGrid").classList.toggle("hidden", !showOverviewCards);
}

function pickPriority(val) {
  document.getElementById("taskPriority").value = val;
  document.querySelectorAll("#prioritySelector .seg-btn").forEach((b) => {
    b.classList.toggle("active", b.dataset.priority === val);
  });
}

document.getElementById("prioritySelector").addEventListener("click", (e) => {
  const btn = e.target.closest(".seg-btn");
  if (btn) pickPriority(btn.dataset.priority);
});

function openTaskModal(task = null) {
  form.reset();
  if (task) {
    document.getElementById("modalTitle").textContent = "Edit Task";
    document.getElementById("submitTaskBtn").textContent = "Save Changes";
    document.getElementById("taskId").value = task.id;
    document.getElementById("taskTitle").value = task.title;
    document.getElementById("taskDesc").value = task.description || "";
    document.getElementById("taskStatus").value = task.status;
    document.getElementById("taskDueDate").value = task.dueDate;
    pickPriority(task.priority);
  } else {
    document.getElementById("modalTitle").textContent = "New Task";
    document.getElementById("submitTaskBtn").textContent = "Create Task";
    document.getElementById("taskId").value = "";
    document.getElementById("taskDueDate").value = new Date().toISOString().split("T")[0];
    pickPriority("Medium");
  }
  modal.classList.remove("hidden");
}

function closeTaskModal() {
  modal.classList.add("hidden");
}

document.getElementById("openModalBtn").addEventListener("click", () => openTaskModal());
document.getElementById("quickAddBtn").addEventListener("click", () => openTaskModal());
document.getElementById("closeModalBtn").addEventListener("click", closeTaskModal);
document.getElementById("cancelModalBtn").addEventListener("click", closeTaskModal);

document.getElementById("toggleSidebarBtn").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("collapsed");
});

form.addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("taskId").value;
  const payload = {
    title: document.getElementById("taskTitle").value,
    description: document.getElementById("taskDesc").value,
    priority: document.getElementById("taskPriority").value,
    status: document.getElementById("taskStatus").value,
    dueDate: document.getElementById("taskDueDate").value
  };

  if (id) {
    Manager.editTask(id, payload);
  } else {
    Manager.createTask(payload);
  }

  closeTaskModal();
  refresh();
});

document.getElementById("taskListBody").addEventListener("click", (e) => {
  const btn = e.target.closest("button");
  if (!btn) return;
  const { act, id } = btn.dataset;

  if (act === "toggle") {
    Manager.toggleDone(id);
    refresh();
  } else if (act === "edit") {
    const task = Manager.getTasks().find((t) => t.id === id);
    if (task) openTaskModal(task);
  } else if (act === "delete") {
    if (confirm("Are you sure you want to delete this task?")) {
      Manager.removeTask(id);
      refresh();
    }
  }
});

document.querySelector(".nav-group").addEventListener("click", (e) => {
  const btn = e.target.closest(".nav-btn");
  if (!btn) return;

  document.querySelectorAll(".nav-btn").forEach((el) => el.classList.remove("active"));
  btn.classList.add("active");

  activeView = btn.dataset.view;
  const titles = {
    overview: "Overview",
    all: "My Tasks",
    today: "Today",
    upcoming: "Upcoming",
    completed: "Completed",
    important: "Important Tasks"
  };
  document.getElementById("viewHeading").textContent = titles[activeView];
  refresh();
});

searchInput.addEventListener("input", refresh);
statusFilter.addEventListener("change", refresh);
priorityFilter.addEventListener("change", refresh);

document.getElementById("resetFiltersBtn").addEventListener("click", () => {
  searchInput.value = "";
  statusFilter.value = "all";
  priorityFilter.value = "all";
  refresh();
});

document.getElementById("resetDemoBtn").addEventListener("click", () => {
  Manager.restoreSamples();
  refresh();
});

document.getElementById("heroDate").textContent = new Date().toLocaleDateString("en-US", {
  weekday: "long",
  month: "long",
  day: "numeric"
}).toUpperCase();

refresh();