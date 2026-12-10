import type { AddTaskResult, Task } from "../models/task.js";

function isSameTitle(a: string, b: string):boolean {
    return a.trim().toLowerCase() == b.trim().toLowerCase();
}

function getNextId(tasks: Task[]):number {
    return tasks.length === 0 ? 1 : Math.max(...tasks.map((task) => task.id)) + 1;
}

export function findTaskByTitle(tasks: Task[], title:string): Task | undefined {
    return tasks.find((task) => isSameTitle(task.title, title));
} 

export function addTask(tasks: Task[], title:string): AddTaskResult {
    const cleanTitle = title.trim();

    if (cleanTitle.length === 0) {
        return {status: "empty"};
    }

    if (findTaskByTitle(tasks, cleanTitle)) {
        return {status: "duplicate"};
    }

    const task: Task = { id: getNextId(tasks), title: cleanTitle, done: false };
    tasks.push(task);
    return { status: "added", task };
}

export function removeTaskByTitle(tasks: Task[], title:string): Task | undefined {
    const index = tasks.findIndex((task) => isSameTitle(task.title, title));
    if (index === -1) {
        return undefined;
    }

    return tasks.splice(index, 1)[0];
}

export function copyTasks(tasks:Task[]): Task[] {
    return tasks.map((task) => ({...task}));
}