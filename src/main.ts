const tasks:string[] = [
    "Learn TypeScript",
    "Practice CSS",
    "Learn Git",
    "Update Portfolio",
    "Learn Python"
];

function IsTaskEmpty():boolean {
    return tasks.length === 0;
}
function WriteTaskIsEmpty() {
    console.log("Task is empty");
}

console.log("Tasks: ");
console.log(tasks, "\n");

// Visa 3 första elementen
console.log("Showing first three elements of tasks:");
if (IsTaskEmpty()) {
    WriteTaskIsEmpty();
} else {
    const firstThreeElements = [...tasks.slice(0,3)];
    console.log(`${firstThreeElements}`);
    console.log("Tasks: \n" + tasks, "\n");
}

// Visa första och sista elementen
console.log("Showing first and last element of tasks:\n")
if (!IsTaskEmpty()) {
    const first = tasks[0];
    const last = tasks[tasks.length - 1];
    console.log(`First: ${first} \nLast: ${last}\n`);
} else {
    WriteTaskIsEmpty();
    console.log();
}

// Lägg till uppgift
const newTask = "Read documentation";
if (newTask.length === 0) {
    console.log("Empty task, nothing added\n");
} else if (tasks.includes(newTask)) {
    console.log(`${newTask}  already exists!\n`);
} else {
    tasks.push(newTask);
    console.log(`Task added: ${newTask}\n`);
}

// Ta bort uppgift
const taskToRemove = "Practice CSS";
if (IsTaskEmpty()) {
    WriteTaskIsEmpty();
} else {
    const index = tasks.indexOf(taskToRemove);
    if (index !== -1) {
        console.log(`Task removed: ${taskToRemove}\n`);
        tasks.splice(index, 1);
    } else {
        console.log("No task was removed\n");
    }
}

// Sök efter uppgift
const searchTask = "Practice CSS";
console.log(`Search: ${searchTask}`);
if (IsTaskEmpty()) {
    WriteTaskIsEmpty();
} else {
    if (tasks.includes(searchTask)) {
        console.log("Task found!\n");
    } else {
        console.log("Task not found!\n");
    }
}

// Presentera alla uppgifter
console.log("Task Tracker");
console.log("------------------");
if (IsTaskEmpty()) {
    WriteTaskIsEmpty();
} else {
    for (let i = 0; i < tasks.length; i++) {
        console.log(`${i + 1}. ${tasks[i]}`);
    }

    console.log("\nAnd backwards:\n");

    for (let i = tasks.length - 1; i >= 0; i--) {
        console.log(`${i + 1}. ${tasks[i]}`);
    }

    const copyOfTasks = [...tasks];
    copyOfTasks[0] = "";
    console.log(`\nCreated a copy with empty tasks: \n${copyOfTasks}`)
    console.log("\nAnd skipping empty tasks:\n");

    let i = 0;
    for (const task of copyOfTasks) {
        i++;
        if (task.length === 0)
            continue;
        console.log(`${i}. ${task}`);
    }
}
console.log("------------------");
console.log(`Total tasks: ${tasks.length}\n`);

// Skapa en kopia av uppgiftslistan
const copies = [...tasks];
copies.push("Learn React");
console.log("Original tasks:");
console.log(tasks);
console.log("\nBackup tasks:");
console.log(copies);