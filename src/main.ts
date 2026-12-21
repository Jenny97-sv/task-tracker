import { tasks, loadTasks } from "./services/taskService.js";
import { initializeEvents, initializeFormEvents } from "./ui/taskEvents.js";
import { renderApp } from "./ui/taskRenderer.js";

tasks.push(...loadTasks());
initializeEvents(); // only once
initializeFormEvents() // only once;
renderApp();