import type { Task, TaskStatus } from "../models/task.js";
import { setEtidingTask } from "../models/task.js";
import { tasks } from "../models/task.js"
import {
    getTasksByStatus,
    getCompletedTasks,
    getTaskCount,
    searchTasks,
    removeTask,
    updateTaskStatus,
} from "../services/taskService.js";
import { getPriorityLabel, getStatusLabel } from "./taskPrinter.js";

export function showFormError(message: string): void {
    const errorElement = document.querySelector("#form-error");

    if (errorElement) {
        errorElement.textContent = message;
    }
}

function setElementText(selector: string, text: string): void {
    const element = document.querySelector(selector);
    if (!element) {
        console.error(`Element not found: ${selector}`);
        return;
    }
    element.textContent = text;
}

function createSpan(text: string, className?: string): HTMLSpanElement {
    const span = document.createElement("span");
    span.textContent = text;
    if (className) {
        span.classList.add(className);
    }
    return span;
}

function isTaskStatus(value: string): value is TaskStatus {
    return value === "todo" || value === "in-progress" || value === "completed";
}

export function createTaskCard(task: Task): HTMLLIElement {
    const card = document.createElement("li");
    card.classList.add("task-card");
    card.dataset.taskId = task.id;

    // Header: title + description
    const header = document.createElement("div");
    header.classList.add("task-header");
    const content = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = task.title;
    const description = document.createElement("p");
    description.classList.add("task-description");
    description.textContent = task.description ?? "No description provided";
    content.append(title, description);
    header.append(content);

    // Badges
    const meta = document.createElement("div");
    meta.classList.add("task-meta");
    const priority = createSpan(`${getPriorityLabel(task.priority)} priority`, "badge");
    priority.classList.add(`priority-${task.priority}`);
    const status = createSpan(getStatusLabel(task.status), "badge");
    status.classList.add(`status-${task.status}`);
    meta.append(priority, status);

    // Time info
    const remaining = Math.max(0, task.estimatedMinutes - task.spentMinutes);
    const exceeded = task.spentMinutes - task.estimatedMinutes;
    const time = document.createElement("div");
    time.classList.add("task-time");
    time.append(
        createSpan(`Estimated: ${task.estimatedMinutes} min`),
        createSpan(`Spent: ${task.spentMinutes} min`),
        createSpan(`Remaining: ${remaining} min`)
    );
    if (exceeded > 0) {
        time.append(createSpan(`Exceeded: ${exceeded} min`, "time-exceeded"));
    }

    // Actions: status select + delete
    const statusSelect = document.createElement("select");
    statusSelect.setAttribute("aria-label", `Change status for ${task.title}`);
    const statuses: TaskStatus[] = ["todo", "in-progress", "completed"];
    for (const s of statuses) {
        const option = document.createElement("option");
        option.value = s;
        option.textContent = getStatusLabel(s);
        statusSelect.append(option);
    }
    statusSelect.value = task.status;
    statusSelect.addEventListener("change", () => {
        const newStatus = statusSelect.value;
        if (isTaskStatus(newStatus)) {
            updateTaskStatus(task.id, newStatus);
            renderApp();
        }
    });

    const editButton = document.createElement("button");
    editButton.type = "button";
    editButton.textContent = "Edit";
    editButton.classList.add("button");
    editButton.setAttribute("aria-label", `Edit ${task.title}`);
    editButton.addEventListener("click", () => {
        openTaskForm(task);
    });

    const deleteButton = document.createElement("button");
    deleteButton.type = "button";
    deleteButton.textContent = "Delete";
    deleteButton.classList.add("button", "button-danger");
    deleteButton.addEventListener("click", () => {
        removeTask(task.id);
        renderApp();
    });

    const actions = document.createElement("div");
    actions.classList.add("task-actions");
    actions.append(statusSelect, editButton, deleteButton);

    card.append(header, meta, time, actions);
    return card;
}

export function getVisibleTasks(): Task[] {
    const searchInput = document.querySelector<HTMLInputElement>("#task-search");
    const statusFilter = document.querySelector<HTMLSelectElement>("#status-filter");
    const priorityFilter = document.querySelector<HTMLSelectElement>("#priority-filter");

    const query = searchInput?.value ?? "";
    const status = statusFilter?.value ?? "all";
    const priority = priorityFilter?.value ?? "all";

    let visibleTasks = searchTasks(query);

    if (status !== "all") {
        visibleTasks = visibleTasks.filter((task) => task.status === status);
    }
    if (priority !== "all") {
        visibleTasks = visibleTasks.filter((task) => task.priority === priority);
    }

    return visibleTasks;
}

export function renderTasks(taskList: Task[] = tasks): void {
    const list = document.querySelector<HTMLElement>("#task-list");
    const emptyState = document.querySelector<HTMLElement>("#empty-state");
    if (!list || !emptyState) {
        console.error("Missing #task-list or #empty-state in index.html");
        return;
    }

    list.replaceChildren(...taskList.map(createTaskCard));
    emptyState.hidden = taskList.length !== 0;

    const count = taskList.length;
    setElementText("#task-count", `${count} ${count === 1 ? "task" : "tasks"}`);
}

export function renderStatistics(): void {
    const total = getTaskCount();
    const completed = getCompletedTasks().length;
    const rate = total === 0 ? 0 : Math.round((completed / total) * 100);

    setElementText("#total-tasks", String(total));
    setElementText("#todo-tasks", String(getTasksByStatus("todo").length));
    setElementText("#in-progress-tasks", String(getTasksByStatus("in-progress").length));
    setElementText("#completed-tasks", String(completed));
    setElementText("#completion-rate", `${rate}%`);

    const progress = document.querySelector<HTMLProgressElement>("#completion-progress");
    if (progress) {
        progress.value = rate;
    }
}

export function renderApp(): void {
    renderTasks(getVisibleTasks());
    renderStatistics();
}

export function openTaskForm(task?: Task): void {
    const form = document.querySelector<HTMLFormElement>("#task-form");
    const formSection = document.querySelector<HTMLElement>("#task-form-section");
    const formHeading = document.querySelector<HTMLElement>("#form-heading"); // This is null
    const titleInput = document.querySelector<HTMLInputElement>("#task-title");
    const descriptionInput = document.querySelector<HTMLInputElement>("#task-description");
    const priorityInput = document.querySelector<HTMLInputElement>("#task-priority");
    const estimatedMinutesInput = document.querySelector<HTMLInputElement>("#task-estimated-minutes");

    if (!form ||
        !formSection ||
        !formHeading ||
        !titleInput ||
        !descriptionInput ||
        !priorityInput ||
        !estimatedMinutesInput
    ) {
        return;
    }

    form.reset();
    showFormError("");

    if (task) {
        setEtidingTask(task.id);

        formHeading.textContent = "Edit task";

        titleInput.value = task.title;
        if (task.description)
            descriptionInput.value = task.description;
        priorityInput.value = task.priority;
        estimatedMinutesInput.valueAsNumber = task.estimatedMinutes;

    }
    else {
        setEtidingTask(null);
        formHeading.textContent = "New task";
    }

    formSection.hidden = false;
    titleInput.focus();
}

export function closeTaskForm():void {
    const form = document.querySelector<HTMLFormElement>("#task-form");
    const formSection = document.querySelector<HTMLElement>("#task-form-section");

    if (form && formSection) {
        form.reset();
        showFormError("");
        formSection.hidden = true;
        setEtidingTask(null);
    }
}