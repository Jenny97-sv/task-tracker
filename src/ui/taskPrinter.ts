import type { Priority, Task, TaskStatus } from "../models/task.js";
import { tasks } from "../models/task.js"
import { getCompletedTasks, getPendingTasks } from "../services/taskService.js"

const DOUBLE_LINE = "=".repeat(32);
const SINGLE_LINE = "-".repeat(32);

export function getPriorityLabel(priority: Priority): string {
    switch (priority) {
        case "low": return "Low";
        case "medium": return "Medium";
        case "high": return "High";
    }
}

export function getStatusLabel(status: TaskStatus): string {
    switch (status) {
        case "todo": return "To do";
        case "in-progress": return "In progress";
        case "completed": return "Completed";
    }
}

export function displayTasks(taskList: Task[] = tasks): void {
    console.log(DOUBLE_LINE);
    console.log("        TASK TRACKER");
    console.log(`${DOUBLE_LINE}\n`);

    if (taskList.length === 0) {
        console.log("No tasks available");
    }

    taskList.forEach((task, index) => {
        const remaining = Math.max(0, task.estimatedMinutes - task.spentMinutes);
        const exceeded = task.spentMinutes - task.estimatedMinutes;

        console.log(`${index + 1}. ${task.title}`);
        console.log(SINGLE_LINE);
        console.log(`Description: ${task.description ?? "No description provided"}`);
        console.log(`Priority: ${getPriorityLabel(task.priority)}`);
        console.log(`Status: ${getStatusLabel(task.status)}`);
        console.log(`Estimated time: ${task.estimatedMinutes} minutes`);
        console.log(`Spent time: ${task.spentMinutes} minutes`);
        console.log(`Remaining time: ${remaining} minutes`);
        if (exceeded > 0) {
            console.log(`Exceeded time: ${exceeded} minutes`);
        }
        console.log(`Created: ${task.createdAt}\n`);
        console.log(SINGLE_LINE);
    });
    console.log(DOUBLE_LINE);
    console.log(`Total tasks: ${taskList.length}`);
    console.log(DOUBLE_LINE);
}

export function displayStatistics(): void {
    const total = tasks.length;
    const completed = getCompletedTasks().length;
    const pending = getPendingTasks().length;
    const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

    console.log(`Total tasks: ${total}`);
    console.log(`Completed: ${completed}`);
    console.log(`Pending: ${pending}`);
    console.log(`Completion rate: ${rate}%`);
}