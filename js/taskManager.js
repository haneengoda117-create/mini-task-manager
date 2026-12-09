import { loadTasks, saveTasks } from "./storage.js";

let tasks = loadTasks();

function persist() {
  saveTasks(tasks);
}

function getTodayISO() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function getAllTasks() {
  return [...tasks];
}

export function getTaskById(id) {
  return tasks.find((task) => task.id === id) || null;
}

export function addTask(data) {
  const newTask = {
    id: crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    title: (data.title || "").trim(),
    description: (data.description || "").trim(),
    status: data.status || "pending",
    priority: data.priority || "medium",
    dueDate: data.dueDate || "",
    important: Boolean(data.important),
    createdAt: new Date().toISOString()
  };

  tasks = [newTask, ...tasks];
  persist();
  return newTask;
}

export function updateTask(id, updates) {
  let updated = null;
  tasks = tasks.map((task) => {
    if (task.id !== id) return task;
    updated = {
      ...task,
      ...updates,
      title: updates.title !== undefined ? updates.title.trim() : task.title,
      description: updates.description !== undefined ? updates.description.trim() : task.description
    };
    return updated;
  });
  persist();
  return updated;
}

export function deleteTask(id) {
  const before = tasks.length;
  tasks = tasks.filter((task) => task.id !== id);
  if (tasks.length !== before) {
    persist();
    return true;
  }
  return false;
}

export function getDashboardMetrics() {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.status === "completed").length;
  const inProgress = tasks.filter((t) => t.status === "in-progress").length;
  const pending = tasks.filter((t) => t.status === "pending").length;
  const completionRate = total > 0 ? Math.round((completed / total) * 100) : 0;

  const today = getTodayISO();
  const dueToday = tasks.filter((t) => t.dueDate === today).length;

  return {
    total,
    completed,
    inProgress,
    pending,
    completionRate,
    dueToday
  };
}

export function getSidebarCounts() {
  const today = getTodayISO();
  return {
    overview: tasks.length,
    "my-tasks": tasks.length,
    today: tasks.filter((t) => t.dueDate === today).length,
    upcoming: tasks.filter((t) => t.dueDate && t.dueDate > today).length,
    completed: tasks.filter((t) => t.status === "completed").length,
    important: tasks.filter((t) => t.important).length
  };
}

export function filterTasks({ view = "overview", search = "", status = "all", priority = "all" } = {}) {
  const today = getTodayISO();
  const query = search.trim().toLowerCase();

  return tasks.filter((task) => {
    if (view === "today" && task.dueDate !== today) return false;
    if (view === "upcoming" && (!task.dueDate || task.dueDate <= today)) return false;
    if (view === "completed" && task.status !== "completed") return false;
    if (view === "important" && !task.important) return false;

    if (status !== "all" && task.status !== status) return false;
    if (priority !== "all" && task.priority !== priority) return false;

    if (query) {
      const inTitle = (task.title || "").toLowerCase().includes(query);
      const inDesc = (task.description || "").toLowerCase().includes(query);
      if (!inTitle && !inDesc) return false;
    }

    return true;
  });
}