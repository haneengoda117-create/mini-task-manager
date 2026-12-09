const VIEW_TITLES = {
  overview: "Overview",
  "my-tasks": "My Tasks",
  today: "Today",
  upcoming: "Upcoming",
  completed: "Completed",
  important: "Important"
};

function escapeHtml(value = "") {
  const div = document.createElement("div");
  div.textContent = value;
  return div.innerHTML;
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning, Haneen";
  if (hour < 18) return "Good afternoon, Haneen";
  return "Good evening, Haneen";
}

function formatDateLabel() {
  return new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric"
  }).toUpperCase();
}

export function setActiveView(view) {
  const titleEl = document.getElementById("currentViewTitle");
  if (titleEl) {
    titleEl.textContent = VIEW_TITLES[view] || "Overview";
  }

  document.querySelectorAll("[data-view]").forEach((el) => {
    el.classList.toggle("active", el.dataset.view === view);
  });
}

export function renderMetrics(metrics) {
  const greetingEl = document.getElementById("greetingText");
  const dateEl = document.getElementById("dateLabel");
  const summaryEl = document.getElementById("heroSummaryText");

  if (greetingEl) greetingEl.textContent = `${getGreeting()} ♡`;
  if (dateEl) dateEl.textContent = formatDateLabel();
  if (summaryEl) {
    summaryEl.textContent = `${metrics.dueToday} due today · ${metrics.inProgress} in progress · ${metrics.completionRate}% completed`;
  }

  const setText = (id, val) => {
    const el = document.getElementById(id);
    if (el) el.textContent = val;
  };

  setText("totalTasksCount", metrics.total);
  setText("completedTasksCount", metrics.completed);
  setText("inProgressTasksCount", metrics.inProgress);
  setText("pendingTasksCount", metrics.pending);
  setText("completionSubText", `${metrics.completionRate}% of all tasks`);

  const completedBar = document.getElementById("completedProgressBar");
  if (completedBar) {
    completedBar.style.width = `${metrics.completionRate}%`;
  }
}

export function renderSidebarCounts(counts) {
  const mapping = {
    countMyTasks: counts["my-tasks"],
    countToday: counts.today,
    countUpcoming: counts.upcoming,
    countCompleted: counts.completed,
    countImportant: counts.important
  };

  Object.entries(mapping).forEach(([id, value]) => {
    const el = document.getElementById(id);
    if (el) el.textContent = value;
  });
}

export function renderTasksTable(tasks) {
  const tbody = document.getElementById("tasksTableBody");
  const emptyBox = document.getElementById("emptyTasksState");
  const tableWrap = document.getElementById("tasksTableContainer");
  const showingCount = document.getElementById("showingTasksCount");

  if (showingCount) {
    showingCount.textContent = `Showing ${tasks.length} tasks`;
  }

  if (!tbody) return;

  if (!tasks.length) {
    tbody.innerHTML = "";
    if (tableWrap) tableWrap.classList.add("hidden");
    if (emptyBox) emptyBox.classList.remove("hidden");
    return;
  }

  if (tableWrap) tableWrap.classList.remove("hidden");
  if (emptyBox) emptyBox.classList.add("hidden");

  tbody.innerHTML = tasks
    .map((task) => {
      const isCompleted = task.status === "completed";
      const statusText =
        task.status === "in-progress"
          ? "In Progress"
          : task.status === "completed"
          ? "Completed"
          : "Pending";
      const priorityText =
        task.priority === "high"
          ? "High"
          : task.priority === "low"
          ? "Low"
          : "Medium";

      return `
        <tr class="${isCompleted ? "task-row-completed" : ""}" data-task-id="${escapeHtml(task.id)}">
          <td>
            <div class="task-cell-main">
              <button
                type="button"
                class="status-check-btn ${isCompleted ? "checked" : ""}"
                data-action="toggle-complete"
                data-id="${escapeHtml(task.id)}"
                aria-label="تغيير حالة الإكمال"
              >
                ${isCompleted ? "✓" : ""}
              </button>
              <div>
                <div class="task-row-title">${escapeHtml(task.title)}</div>
                ${task.description ? `<div class="task-row-desc">${escapeHtml(task.description)}</div>` : ""}
              </div>
            </div>
          </td>
          <td><span class="priority-badge priority-${escapeHtml(task.priority)}">${escapeHtml(priorityText)}</span></td>
          <td><span class="status-badge status-${escapeHtml(task.status)}">${escapeHtml(statusText)}</span></td>
          <td>${escapeHtml(task.dueDate || "—")}</td>
          <td>
            <div class="row-actions">
              <button type="button" class="action-link" data-action="edit" data-id="${escapeHtml(task.id)}">Edit</button>
              <button type="button" class="action-link danger" data-action="delete" data-id="${escapeHtml(task.id)}">Delete</button>
            </div>
          </td>
        </tr>
      `;
    })
    .join("");
}

export function openTaskModal(task = null) {
  const modal = document.getElementById("taskModal");
  if (!modal) return;

  document.getElementById("modalHeading").textContent = task ? "Edit Task" : "Add New Task";
  document.getElementById("taskId").value = task ? task.id : "";
  document.getElementById("taskTitle").value = task ? task.title : "";
  document.getElementById("taskDescription").value = task ? task.description || "" : "";
  document.getElementById("taskStatus").value = task ? task.status || "pending" : "pending";
  document.getElementById("taskPriority").value = task ? task.priority || "medium" : "medium";
  document.getElementById("taskDueDate").value = task ? task.dueDate || "" : "";
  document.getElementById("taskImportant").checked = task ? Boolean(task.important) : false;

  modal.classList.remove("hidden");
  document.getElementById("taskTitle").focus();
}

export function closeTaskModal() {
  const modal = document.getElementById("taskModal");
  if (modal) modal.classList.add("hidden");
}