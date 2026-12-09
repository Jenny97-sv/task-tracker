const tasks:string[] = [
    "Learn TypeScript",
    "Practice CSS",
    "Learn Git",
    "Update Portfolio",
    "Learn Python"
];

function isArrayEmpty<T>(arrayVariable:T[]):boolean {
    return arrayVariable.length === 0;
}
function logNoTask() {
    log("Task is empty");
}
function log(value:unknown = "") {
    console.log(value);
}

log("Tasks: ");
log(`${tasks} \n`);

// Visa 3 första elementen
log("Showing first three elements of tasks:");
if (isArrayEmpty(tasks)) {
    logNoTask();
} else {
    const firstThreeElements = [...tasks.slice(0,3)];
    log(`${firstThreeElements}`);
    // Log("Tasks: \n" + tasks + "\n");
    log(`Tasks: \n${tasks} \n`)
}

// Visa första och sista elementen
log("Showing first and last element of tasks:\n")
if (!isArrayEmpty(tasks)) {
    const firstTask = tasks[0];
    const lastTask = tasks.at(-1);
    log(`First: ${firstTask} \nLast: ${lastTask}\n`);
} else {
    logNoTask();
    log("");
}

// Lägg till uppgift
const newTask = "Read documentation";
if (newTask.trim().length === 0) {
    log("Empty task, nothing added\n");
} else if (tasks.includes(newTask)) {
    log(`${newTask} already exists!\n`);
} else {
    tasks.push(newTask);
    log(`Task added: ${newTask}\n`);
}

// Ta bort uppgift
const taskToRemove = "Practice CSS";
if (isArrayEmpty(tasks)) {
    logNoTask();
} else {
    const taskIndex = tasks.indexOf(taskToRemove);
    if (taskIndex !== -1) {
        tasks.splice(taskIndex, 1);
        log(`Task removed: ${taskToRemove}\n`);
    } else {
        log("Task not found!\n");
    }
}

// Sök efter uppgift
const searchTask = "Practice CSS";
log(`Search: ${searchTask}`);
if (isArrayEmpty(tasks)) {
    logNoTask();
} else {
    if (tasks.includes(searchTask)) {
        log("Task found!\n");
    } else {
        log("Task not found!\n");
    }
}

// Presentera alla uppgifter
log("Task Tracker");
log("------------------");
if (isArrayEmpty(tasks)) {
    logNoTask();
} else {
    for (let i = 0; i < tasks.length; i++) {
        log(`${i + 1}. ${tasks[i]}`);
    }

    log("\nAnd backwards:\n");

    for (let i = tasks.length - 1; i >= 0; i--) {
        log(`${i + 1}. ${tasks[i]}`);
    }

    const tasksWithEmptyTitles = [...tasks];
    tasksWithEmptyTitles[0] = "";
    log(`\nCreated a copy with empty tasks: \n${tasksWithEmptyTitles}`)
    log("\nAnd skipping empty tasks:\n");

    for (const [position, task] of tasksWithEmptyTitles.entries()) {
        if (task.length === 0)
            continue;
        log(`${position + 1}. ${task}`);
    } 
}
log("------------------");
log(`Total tasks: ${tasks.length}\n`);

// Skapa en kopia av uppgiftslistan
const backupTasks = [...tasks];
backupTasks.push("Learn React");
log("Original tasks:");
log(`${tasks}`);
log("\nBackup tasks:");
log(`${backupTasks}`);