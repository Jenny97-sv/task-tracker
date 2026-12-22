import { tasks } from "./models/task.js";
import { loadTasks } from "./storage/storage.js";
import { initializeEvents, initializeFormEvents } from "./ui/taskEvents.js";
import { renderApp } from "./ui/taskRenderer.js";

tasks.push(...loadTasks());
initializeEvents(); // only once
initializeFormEvents() // only once;
renderApp();