import { loadTasks, saveTasks, resetSampleTasks } from "./storage.js";

let tasks = loadTasks();

export function getTasks() {
  return tasks;
}

export function createTask(data) {
  const item = {
    id: `task-${Date.now()}`,
    title: data.title.trim(),
    description: data.description.trim(),
    priority: data.priority,
    status: data.status,
    dueDate: data.dueDate
  };
  tasks.unshift(item);
  saveTasks(tasks);
}

export function editTask(id, data) {
  tasks = tasks.map((t) => (t.id === id ? { ...t, ...data } : t));
  saveTasks(tasks);
}

export function removeTask(id) {
  tasks = tasks.filter((t) => t.id !== id);
  saveTasks(tasks);
}

export function toggleDone(id) {
  tasks = tasks.map((t) => {
    if (t.id === id) {
      return { ...t, status: t.status === "Completed" ? "Pending" : "Completed" };
    }
    return t;
  });
  saveTasks(tasks);
}

export function restoreSamples() {
  tasks = resetSampleTasks();
}

export function queryTasks({ view = "overview", search = "", status = "all", priority = "all" }) {
  const today = new Date().toISOString().split("T")[0];
  const q = search.trim().toLowerCase();

  return tasks.filter((task) => {
    if (view === "today" && task.dueDate !== today) return false;
    if (view === "upcoming" && task.dueDate <= today) return false;
    if (view === "completed" && task.status !== "Completed") return false;
    if (view === "important" && task.priority !== "High") return false;

    const matchText =
      !q ||
      task.title.toLowerCase().includes(q) ||
      (task.description && task.description.toLowerCase().includes(q));

    const matchStatus = status === "all" || task.status === status;
    const matchPriority = priority === "all" || task.priority === priority;

    return matchText && matchStatus && matchPriority;
  });
}

export function getSummaryCounts() {
  const today = new Date().toISOString().split("T")[0];
  return {
    total: tasks.length,
    completed: tasks.filter((t) => t.status === "Completed").length,
    inProgress: tasks.filter((t) => t.status === "In Progress").length,
    pending: tasks.filter((t) => t.status === "Pending").length,
    today: tasks.filter((t) => t.dueDate === today).length,
    upcoming: tasks.filter((t) => t.dueDate > today).length,
    important: tasks.filter((t) => t.priority === "High").length
  };
}