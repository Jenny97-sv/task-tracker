import {
    addTask,
    addSpentTime,
    updateTaskStatus
} from "./services/taskService.js";
import { renderStatistics, renderTasks } from "./ui/taskRenderer.js";

// add tasks
const learnTS = addTask(
    "Learn TypeScript",
    "high",
    200,
    "Learn TypeScript as much as you can!"
);
const practiceCSS = addTask(
    "Practice CSS",
    "low",
    5
);
const learnGit = addTask(
    "Learn Git",
    "medium",
    200,
    "Learn how to use git properly before entering a real job!"
);
const updatePortfolio = addTask(
    "Update portfolio",
    "high",
    500,
);
const readDocumentation = addTask(
    "Read Documentation",
    "medium",
    200
);

if (practiceCSS) {
    addSpentTime(practiceCSS.id, 10);
}

if (readDocumentation) {
    updateTaskStatus(readDocumentation.id, "completed");
}
if (updatePortfolio) {
    updateTaskStatus(updatePortfolio.id, "in-progress");
}

renderTasks();
renderStatistics();