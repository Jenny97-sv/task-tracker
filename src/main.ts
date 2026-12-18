import { addTask, addSpentTime, updateTaskStatus } from "./services/taskService.js";
import { initializeEvents, initializeFormEvents } from "./ui/taskEvents.js";
import { renderApp } from "./ui/taskRenderer.js";

addTask("Learn TypeScript", "high", 60, "Practice TypeScript fundamentals");
const css = addTask("Practice modern CSS", "high", 90, "Practice Flexbox and Grid");
addTask("Learn Git", "low", 30);
const portfolio = addTask("Update portfolio", "medium", 120, "Add recent projects to portfolio");

if (css) {
    updateTaskStatus(css.id, "in-progress");
    addSpentTime(css.id, 20);
}
if (portfolio) {
    updateTaskStatus(portfolio.id, "completed");
}

initializeEvents(); // only once
initializeFormEvents() // only once;
renderApp();