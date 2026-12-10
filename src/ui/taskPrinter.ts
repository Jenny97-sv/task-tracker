import type { AddTaskResult, Task } from "../models/task.js";

const WIDTH = 32;
const DOUBLE_LINE = "_".repeat(WIDTH);
const SINGLE_LINE = "-".repeat(WIDTH);

export function printTasks(tasks: Task[]):void {
    console.log(DOUBLE_LINE);
    console.log("       TASK TRACKER");
    console.log(`${DOUBLE_LINE}\n`);

    if (tasks.length === 0) {
        console.log("No tasks available");
    } else {
        tasks.forEach((task, index) => {
            const mark = task.done ? "x" : " ";
            console.log(`${index + 1}. [${mark}] ${task.title}`);
        });
    }

    console.log(`\n${SINGLE_LINE}`);
    console.log(`Total tasks: ${tasks.length}`);
    console.log(DOUBLE_LINE);
}

export function formatAddResult(result: AddTaskResult): string {
    switch(result.status) {
        case "added":
            return `Task added: ${result.task.title}`;
        case "duplicate":
            return `Task already exists!`;
        case "empty":
            return "Task title cannot be empty!";
    }
}