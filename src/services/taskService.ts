import type { Priority, Task, TaskStatus } from "../models/task.js";
import { showFormError } from "../ui/taskRenderer.js";

export const tasks: Task[] = [];

export let editingTaskId: string | null = null;

export const STORAGE_KEY = "task-tracker-tasks";

export function saveTasks(): void {
    try {
        const json = JSON.stringify(tasks);
        localStorage.setItem(STORAGE_KEY, json);
    } catch(error) {
        console.log("Could not save tasks: " + error);
    }
}
export function loadTasks(): Task[] {
    try {
        const savedTasks = localStorage.getItem(STORAGE_KEY);
        if (savedTasks === null) {
            return[];
        }

        const parsedTasks: unknown = JSON.parse(savedTasks);
        if (!Array.isArray(parsedTasks)) {
            throw new Error("Stored tasks must be an array");
        }
        return parsedTasks;
    }
    catch (error) {
        console.log("Could not load tasks: ", error);
        return [];
    }
}

export function validateTask(title:string, estimatedMinutes: number): string | null {
    if (title.trim().length === 0) {
        return "Task title cannot be empty!";
    }
    if (!Number.isFinite(estimatedMinutes) || estimatedMinutes <= 0 || !Number.isInteger(estimatedMinutes)) {
        return "Estimated time must be a number greated than 0 and an integer!";
    }
    return null;
}

export function getTaskById(id: string): Task | undefined {
    return tasks.find((task) => task.id === id);
}

export function addTask(
    title:string,
    priority:Priority,
    estimatedMinutes:number,
    description?:string
) : Task | undefined {
    const validationError = validateTask(title, estimatedMinutes);
    if (validationError !== null) {
        return undefined;
    }
    const task: Task = {
        id: crypto.randomUUID(),
        title: title.trim(),
        description: description?.trim() || undefined,
        priority,
        status: "todo",
        estimatedMinutes,
        spentMinutes: 0,
        createdAt: new Date().toISOString().slice(0, 10)
    };
    tasks.push(task);
    saveTasks();
    return task;
}

export function updateTask(
    id: string,
    title: string,
    priority: Priority,
    estimatedMinutes: number,
    description?: string
) : void {
    const task = getTaskById(id);
    if (!task) {
        console.log("Task not found!");
        return;
    }

    const validatedError = validateTask(title, estimatedMinutes);
    if (validatedError !== null) {
        console.log(validatedError);
        return;
    }

    task.title = title.trim();
    task.description = description?.trim() || undefined;
    task.priority = priority;
    task.estimatedMinutes = estimatedMinutes;

    saveTasks();
}

export function updateTaskStatus(id: string, status: TaskStatus): void {
    const task = getTaskById(id);
    if (!task) {
        console.log("Task not found!");
        return;
    }
    task.status = status;
    console.log(`Status updated: ${task.title} -> ${status}`);

    saveTasks();
}

export function getTasksByStatus(status: TaskStatus): Task[] {
    return tasks.filter((task) => task.status === status);
}

export function getCompletedTasks(): Task[] {
    return getTasksByStatus("completed");
}

export function getPendingTasks(): Task[] {
    return tasks.filter((task) => task.status !== "completed");
}

function isSameTitle(a: string, b: string): boolean {
    return a.trim().toLowerCase() === b.trim().toLowerCase();
}

export function removeTaskByTitle(title: string): Task | undefined {
    const index = tasks.findIndex((task) => isSameTitle(task.title, title));
    if (index === -1) {
        return undefined;
    }
    return tasks.splice(index, 1)[0];
}

export function findTaskByTitle(title:string): Task | undefined {
    return tasks.find((task) => isSameTitle(task.title, title));
}

export function copyTasks(): Task[] {
    return tasks.map((task) => ({ ...task }));
}

export function addSpentTime(id: string, minutes: number): void {
    const task = getTaskById(id);
    if (!task || !Number.isFinite(minutes) || minutes <= 0) {
        console.log("Invalid task or time!");
        return;
    }
    task.spentMinutes += minutes;
    saveTasks();
}

export function removeTask(id: string): void {
    const index = tasks.findIndex((task) => task.id === id);
    if (index === -1) {
        console.log("Task not found!");
        return;
    }
    tasks.splice(index, 1);
    saveTasks();
}

export function searchTasks(query: string): Task[] {
    const searchQuery = query.trim().toLocaleLowerCase();
    return tasks.filter((task) => task.title.toLocaleLowerCase().includes(searchQuery));
}

export function getTaskCount(taskList: Task[] = tasks): number {
    return taskList.length;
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
        editingTaskId = task.id;

        formHeading.textContent = "Edit task";

        titleInput.value = task.title;
        if (task.description)
            descriptionInput.value = task.description;
        priorityInput.value = task.priority;
        estimatedMinutesInput.valueAsNumber = task.estimatedMinutes;

    }
    else {
        editingTaskId = null;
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
        editingTaskId = null;   
    }
}