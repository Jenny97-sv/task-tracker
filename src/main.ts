import { tasks } from "./models/task.js";
import { loadTasks } from "./storage/storage.js";
import { initializeEvents, initializeFormEvents, initializeExampleTasksEvents } from "./ui/taskEvents.js";
import { renderApp } from "./ui/taskRenderer.js";
import { initializeTasks } from "./services/taskService.js";

initializeTasks();
initializeEvents(); // only once
initializeFormEvents() // only once;
initializeExampleTasksEvents(); // only once

renderApp();