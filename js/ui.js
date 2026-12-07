export function renderMetricsAndSidebar(counts) {
  const { total, completed, inProgress, pending, today, upcoming, important } = counts;
  const pct = (n) => (total === 0 ? 0 : Math.round((n / total) * 100));

  document.getElementById("mTotal").textContent = total;
  document.getElementById("mCompleted").textContent = completed;
  document.getElementById("mInProgress").textContent = inProgress;
  document.getElementById("mPending").textContent = pending;

  document.getElementById("pCompleted").style.width = `${pct(completed)}%`;
  document.getElementById("pInProgress").style.width = `${pct(inProgress)}%`;
  document.getElementById("pPending").style.width = `${pct(pending)}%`;

  document.getElementById("fCompleted").textContent = `${pct(completed)}% of all tasks`;
  document.getElementById("heroSummary").textContent =
    `${today} due today · ${inProgress} in progress · ${pct(completed)}% completed`;

  document.getElementById("cntAll").textContent = total;
  document.getElementById("cntToday").textContent = today;
  document.getElementById("cntUpcoming").textContent = upcoming;
  document.getElementById("cntCompleted").textContent = completed;
  document.getElementById("cntImportant").textContent = important;
}

export function renderTasks(list) {
  const tbody = document.getElementById("taskListBody");
  const emptyBox = document.getElementById("emptyBox");
  const counterText = document.getElementById("visibleCountText");

  tbody.innerHTML = "";
  counterText.textContent = `Showing ${list.length} ${list.length === 1 ? "task" : "tasks"}`;

  if (list.length === 0) {
    emptyBox.classList.remove("hidden");
    return;
  }

  emptyBox.classList.add("hidden");

  list.forEach((task) => {
    const isDone = task.status === "Completed";
    const statusClass = `s-${task.status.replace(/\s+/g, "-")}`;

    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>
        <div class="task-cell">
          <button class="check-btn ${isDone ? "done" : ""}" data-act="toggle" data-id="${task.id}" title="Mark Complete">
            ${isDone ? "✓" : ""}
          </button>
          <div>
            <div class="t-title ${isDone ? "done" : ""}">${escapeText(task.title)}</div>
            ${task.description ? `<div class="t-desc">${escapeText(task.description)}</div>` : ""}
          </div>
        </div>
      </td>
      <td><span class="chip p-${task.priority}">${task.priority}</span></td>
      <td><span class="chip ${statusClass}">${task.status}</span></td>
      <td style="color: var(--text-gray); font-size: 0.85rem; font-weight: 600;">${task.dueDate || "-"}</td>
      <td style="text-align: right; white-space: nowrap;">
        <button class="row-btn" data-act="edit" data-id="${task.id}">Edit</button>
        <button class="row-btn danger" data-act="delete" data-id="${task.id}">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function escapeText(text) {
  const span = document.createElement("span");
  span.textContent = text;
  return span.innerHTML;
}