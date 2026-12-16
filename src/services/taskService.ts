import type { Priority, Task, TaskStatus } from "../models/task.js";

export const tasks: Task[] = [];

export function validateTask(title:string, esttimatedMinutes: number): boolean {
    if (title.trim().length === 0) {
        console.log("Task title cannot be empty!");
        return false;
    }
    if (!Number.isFinite(esttimatedMinutes) || esttimatedMinutes <= 0) {
        console.log("Estimated time must be a number greated than 0!");
        return false;
    }
    return true;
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
    if (!validateTask(title, estimatedMinutes)) {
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
    if (!validateTask(title, estimatedMinutes)) {
        return;
    }

    task.title = title.trim();
    task.description = description?.trim() || undefined;
    task.priority = priority;
    task.estimatedMinutes = estimatedMinutes;
}

export function updateTaskStatus(id: string, status: TaskStatus): void {
    const task = getTaskById(id);
    if (!task) {
        console.log("Task not found!");
        return;
    }
    task.status = status;
    console.log(`Status updated: ${task.title} -> ${status}`);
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
}

export function removeTask(id: string): void {
    const index = tasks.findIndex((task) => task.id === id);
    if (index === -1) {
        console.log("Task not found!");
        return;
    }
    tasks.splice(index, 1);
}

export function searchTasks(query: string): Task[] {
    const searchQuery = query.trim().toLocaleLowerCase();
    return tasks.filter((task) => task.title.toLocaleLowerCase().includes(searchQuery));
}

export function getTaskCount(taskList: Task[] = tasks): number {
    return taskList.length;
}