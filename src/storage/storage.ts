import { Task } from "../models/task.js"

export const STORAGE_KEY = "task-tracker-tasks";

export function saveTasks(tasks: Task[]): void {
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