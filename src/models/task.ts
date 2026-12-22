export type Priority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "in-progress" | "completed";

export interface Task {
    id: string;
    title: string;
    description?: string;
    priority: Priority;
    status: TaskStatus;
    estimatedMinutes: number;
    spentMinutes: number;
    createdAt: string;
}

export const tasks: Task[] = [];
let editingTaskId: string | null = null;

export function getEditingTask(): string | null {
    return editingTaskId;
}

export function setEtidingTask(value: string | null): void {
    editingTaskId = value;
}