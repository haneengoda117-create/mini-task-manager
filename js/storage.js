const STORAGE_KEY = "taskflow_purple_light_v3";

function relDate(daysOffset = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return d.toISOString().split("T")[0];
}

const SAMPLE_TASKS = [
  {
    id: "t-1",
    title: "Ship Mini Task Manager v1 to staging",
    description: "Verify CRUD actions, LocalStorage sync, and responsive layout",
    priority: "High",
    status: "In Progress",
    dueDate: relDate(0)
  },
  {
    id: "t-2",
    title: "Polish purple light-mode design system",
    description: "Refine card shadows, badges, sidebar states, and progress bars",
    priority: "High",
    status: "Completed",
    dueDate: relDate(-2)
  },
  {
    id: "t-3",
    title: "Test search & status/priority filters",
    description: "Ensure combined filtering works smoothly across all views",
    priority: "Medium",
    status: "Completed",
    dueDate: relDate(-1)
  },
  {
    id: "t-4",
    title: "Prepare team demo & code walkthrough",
    description: "Assign clear ownership for storage, taskManager, UI, and Git workflow",
    priority: "High",
    status: "Pending",
    dueDate: relDate(0)
  },
  {
    id: "t-5",
    title: "Write README.md & capture screenshots",
    description: "Include setup steps, feature summary, and challenges solved",
    priority: "Medium",
    status: "Pending",
    dueDate: relDate(2)
  },
  {
    id: "t-6",
    title: "Clean up commit history on GitHub",
    description: "Use descriptive commit messages per feature/module",
    priority: "Low",
    status: "Completed",
    dueDate: relDate(-3)
  }
];

export function loadTasks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      saveTasks(SAMPLE_TASKS);
      return [...SAMPLE_TASKS];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...SAMPLE_TASKS];
  } catch {
    return [...SAMPLE_TASKS];
  }
}

export function saveTasks(tasks) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tasks));
}

export function resetSampleTasks() {
  saveTasks(SAMPLE_TASKS);
  return [...SAMPLE_TASKS];
}