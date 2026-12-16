import type {Task} from "./models/task.js";
import {
    addTask,
    copyTasks,
    findTaskByTitle,
    removeTaskByTitle,
    updateTask,
    updateTaskStatus
} from "./services/taskService.js";
import { displayStatistics, displayTasks } from "./ui/taskPrinter.js";

const tasks: Task[] = [];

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

// add invalid tasks
addTask("", "low", 30);
addTask("    ", "low", 30);
addTask("Negative time", "low", -5);
addTask("Zero time", "low", 0);

// update a task
if (practiceCSS)
    updateTask(practiceCSS.id, "Practice modern CSS", "high", 90, "Practice flexbox and grid");

// change status
if (learnTS) {
    updateTaskStatus(learnTS.id, "in-progress");
    updateTaskStatus(learnTS.id, "completed");
    updateTaskStatus(learnTS.id, "todo");
}
updateTaskStatus("an-invalid-id", "completed");

// Remove tasks
for (const title of ["Practice CSS", "Learn Python"]) {
    const removed = removeTaskByTitle(title);
    console.log(removed ? `Task removed: ${removed.title}` : `Task not found!`);
}
console.log();

// Search tasks
for (const title of ["Learn Git", "Learn Python"]) {
    const found = findTaskByTitle(title);
    console.log(`Search: ${title}`);
    console.log(`Result: ${found ? "Task found!" : "Task not found!"}`);
}
console.log();

// backup
const backupTasks = copyTasks();
removeTaskByTitle("Learn Git");
console.log("\nOriginal tasks:", ...[]);
displayTasks();
console.log("Backup tasks:");
console.log(backupTasks.map((task) => task.title));

displayStatistics();