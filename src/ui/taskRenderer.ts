import type { Task } from "../models/task.js";
import { tasks, getTasksByStatus } from "../services/taskService.js";
import { getPriorityLabel, getStatusLabel } from "./taskPrinter.js";

function setElementText(selector: string, text: string): void {
    const element = document.querySelector(selector);
    if (!element) {
        console.error(`Element not found: ${selector}`);
        return;
    }
    element.textContent = text;
}

function createTextElement<K extends keyof HTMLElementTagNameMap>(
    tag: K,
    className: string,
    text: string
): HTMLElementTagNameMap[K] {
    const element = document.createElement(tag);
    element.className = className;
    element.textContent = text;
    return element;
}

export function createTaskCard(task: Task): HTMLLIElement {
    const card = document.createElement("li");
    card.className = "task-card";
    card.dataset.taskId = task.id;
    
    const remaining = Math.max(0, task.estimatedMinutes - task.spentMinutes);
    const exceeded = task.spentMinutes - task.estimatedMinutes;

    const time = document.createElement("div");
    time.className = "task-time";
    time.append(
        createTextElement("span", "", `Estimated: ${task.estimatedMinutes} min`),
        createTextElement("span", "", `Spent: ${task.spentMinutes} min`),
        createTextElement("span", "", `Remaining: ${remaining} min`)
    );
    if (exceeded > 0) {
        time.append(createTextElement("span", "time-exceeded", `Exceeded: ${exceeded}`));
    }

    card.append(
        createTextElement("h3", "task-title", task.title),
        createTextElement("p", "task-description", task.description ?? "No description"),
        createTextElement("span", "task-priority", getPriorityLabel(task.priority)),
        createTextElement("span", "task-status", getStatusLabel(task.status)),
        time
    );
    return card;
}

export function renderTasks(taskList: Task[] = tasks): void {
    const list = document.querySelector<HTMLElement>("#task-list");
    const emptyState = document.querySelector<HTMLElement>("#empty-state");
    if (!list || !emptyState) {
        console.error("Missing #task-list or #empty-state in index.html");
        return;
    }

    list.replaceChildren(...taskList.map(createTaskCard));
    emptyState.hidden = taskList.length > 0;

    const count = taskList.length;
    setElementText("#task-count", `${count} ${count === 1 ? "task" : "tasks"}`);
}

export function renderStatistics(): void {
    setElementText("#total-tasks", String(tasks.length));
    setElementText("#todo-tasks", String(getTasksByStatus("todo").length));
    setElementText("#in-progress-tasks", String(getTasksByStatus("in-progress").length));
    setElementText("#completed-tasks", String(getTasksByStatus("completed").length));
}