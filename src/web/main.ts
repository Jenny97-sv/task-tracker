import { isStatus, STATUS_LABELS, STATUSES } from "../models/task.js";
import type { Status, Task, TaskList } from "../models/task.js";
import {
    createList,
    deleteList,
    findList,
    getProgress,
    renameList,
} from "../services/taskListService.js";
import {
    addTask,
    removeTaskById,
    renameTask,
    setTaskStatus,
} from "../services/taskService.js";
import {
    formatAddResult,
    formatCreateListResult,
    formatRenameListResult,
    formatRenameResult,
} from "../ui/taskPrinter.js";

const LISTS_KEY = "task-tracker.lists";
const OLD_TASKS_KEY = "task-tracker.tasks"; // the single-list version of the app
const SOUND_KEY = "task-tracker.sound";
const PRAISE = ["Great job!", "Nice work!", "Task complete!", "You did it!"];

const successSound = new Audio("/little-splash.wav");

function getElement<T extends HTMLElement>(id: string): T {
    const element = document.getElementById(id);
    if (!element) {
        throw new Error(`Missing element: #${id}`);
    }
    return element as T;
}

const soundToggle = getElement<HTMLInputElement>("sound-toggle");

const homeView = getElement<HTMLElement>("home-view");
const listForm = getElement<HTMLFormElement>("list-form");
const listInput = getElement<HTMLInputElement>("list-input");
const homeMessage = getElement<HTMLParagraphElement>("home-message");
const listCards = getElement<HTMLUListElement>("list-cards");
const homeSummary = getElement<HTMLParagraphElement>("home-summary");

const listView = getElement<HTMLElement>("list-view");
const backButton = getElement<HTMLButtonElement>("back-button");
const listTitle = getElement<HTMLHeadingElement>("list-title");
const form = getElement<HTMLFormElement>("add-form");
const input = getElement<HTMLInputElement>("task-input");
const message = getElement<HTMLParagraphElement>("message");
const taskListElement = getElement<HTMLUListElement>("task-list");
const summary = getElement<HTMLParagraphElement>("summary");

// ---------- Storage ----------

// Accepts old saved data too: tasks saved with "done: true/false" become a status.
function toTask(item: unknown): Task | undefined {
    if (typeof item !== "object" || item === null) {
        return undefined;
    }
    const raw = item as Record<string, unknown>;
    if (typeof raw.id !== "number" || typeof raw.title !== "string") {
        return undefined;
    }
    const status: Status = isStatus(raw.status)
        ? raw.status
        : raw.done === true
          ? "done"
          : "todo";
    return { id: raw.id, title: raw.title, status };
}

function toTasks(items: unknown[]): Task[] {
    return items.map(toTask).filter((task): task is Task => task !== undefined);
}

function toList(item: unknown): TaskList | undefined {
    if (typeof item !== "object" || item === null) {
        return undefined;
    }
    const raw = item as Record<string, unknown>;
    if (typeof raw.id !== "number" || typeof raw.name !== "string" || !Array.isArray(raw.tasks)) {
        return undefined;
    }
    return { id: raw.id, name: raw.name, tasks: toTasks(raw.tasks) };
}

// Tasks from the single-list version of the app, used once to create "My tasks".
function loadOldTasks(): Task[] {
    const saved = localStorage.getItem(OLD_TASKS_KEY);
    if (!saved) {
        return [];
    }
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? toTasks(parsed) : [];
}

function loadLists(): TaskList[] {
    try {
        const saved = localStorage.getItem(LISTS_KEY);
        if (saved) {
            const parsed: unknown = JSON.parse(saved);
            if (!Array.isArray(parsed)) {
                return [];
            }
            return parsed
                .map(toList)
                .filter((list): list is TaskList => list !== undefined);
        }

        const oldTasks = loadOldTasks();
        return oldTasks.length > 0 ? [{ id: 1, name: "My tasks", tasks: oldTasks }] : [];
    } catch {
        return [];
    }
}

function saveLists(): void {
    try {
        localStorage.setItem(LISTS_KEY, JSON.stringify(lists));
    } catch {
        // Storage can be unavailable (private mode, full disk). The app still works.
    }
}

function loadSoundSetting(): boolean {
    try {
        return localStorage.getItem(SOUND_KEY) !== "off";
    } catch {
        return true;
    }
}

function saveSoundSetting(enabled: boolean): void {
    try {
        localStorage.setItem(SOUND_KEY, enabled ? "on" : "off");
    } catch {
        // Ignore: the setting just won't be remembered.
    }
}

// ---------- State ----------

const lists: TaskList[] = loadLists();
let openListId: number | undefined;
let editingTaskId: number | undefined;
let renamingListId: number | undefined;
let confirmingDeleteId: number | undefined;

function getOpenList(): TaskList | undefined {
    return openListId === undefined ? undefined : findList(lists, openListId);
}

// ---------- Navigation (the URL hash, so the back button works) ----------

function readOpenListId(): number | undefined {
    const match = /^#list-(\d+)$/.exec(window.location.hash);
    if (!match) {
        return undefined;
    }
    const id = Number(match[1]);
    return findList(lists, id) ? id : undefined;
}

function openList(id: number): void {
    window.location.hash = `list-${id}`;
}

function goHome(): void {
    window.location.hash = "";
}

function showRoute(): void {
    openListId = readOpenListId();
    editingTaskId = undefined;
    renamingListId = undefined;
    confirmingDeleteId = undefined;
    message.textContent = "";
    homeMessage.textContent = "";
    render();
}

// ---------- Celebration ----------

function playSuccessSound(): void {
    if (!soundToggle.checked) {
        return;
    }
    successSound.currentTime = 0;
    void successSound.play().catch(() => {
        // Blocked or missing file: the visual celebration still works.
    });
}

function celebrate(): void {
    const praise = PRAISE[Math.floor(Math.random() * PRAISE.length)] ?? "Great job!";

    const overlay = document.createElement("div");
    overlay.className = "celebration";
    overlay.setAttribute("aria-hidden", "true");

    const emoji = document.createElement("div");
    emoji.className = "celebration-emoji";
    emoji.textContent = "👍";

    const text = document.createElement("div");
    text.className = "celebration-text";
    text.textContent = praise;

    overlay.append(emoji, text);
    document.body.append(overlay);
    window.setTimeout(() => overlay.remove(), 1600);

    message.textContent = praise; // also read out by screen readers
    playSuccessSound();
}

// ---------- Editing tasks ----------

function startEdit(id: number): void {
    editingTaskId = id;
    message.textContent = "";
    render();
}

function cancelEdit(): void {
    editingTaskId = undefined;
    message.textContent = "";
    render();
}

function saveEdit(taskList: TaskList, id: number, newTitle: string): void {
    const result = renameTask(taskList.tasks, id, newTitle);
    if (result === "renamed") {
        editingTaskId = undefined;
        message.textContent = "";
        update();
    } else {
        message.textContent = formatRenameResult(result); // stay in edit mode
    }
}

// ---------- Editing lists ----------

function startListRename(id: number): void {
    renamingListId = id;
    confirmingDeleteId = undefined;
    homeMessage.textContent = "";
    render();
}

function cancelListRename(): void {
    renamingListId = undefined;
    homeMessage.textContent = "";
    render();
}

function saveListRename(id: number, newName: string): void {
    const result = renameList(lists, id, newName);
    if (result === "renamed") {
        renamingListId = undefined;
        homeMessage.textContent = "";
        update();
    } else {
        homeMessage.textContent = formatRenameListResult(result); // stay in edit mode
    }
}

function startListDelete(id: number): void {
    confirmingDeleteId = id;
    renamingListId = undefined;
    homeMessage.textContent = "";
    render();
}

// ---------- Rendering ----------

function createButton(label: string, ariaLabel: string, onClick: () => void): HTMLButtonElement {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.setAttribute("aria-label", ariaLabel);
    button.addEventListener("click", onClick);
    return button;
}

function createStatusSelect(taskList: TaskList, task: Task): HTMLSelectElement {
    const select = document.createElement("select");
    select.setAttribute("aria-label", `Status for ${task.title}`);

    for (const status of STATUSES) {
        const option = document.createElement("option");
        option.value = status;
        option.textContent = STATUS_LABELS[status];
        option.selected = status === task.status;
        select.append(option);
    }

    select.addEventListener("change", () => {
        const newStatus = select.value;
        if (!isStatus(newStatus)) {
            return;
        }
        const wasDone = task.status === "done";
        setTaskStatus(taskList.tasks, task.id, newStatus);
        if (newStatus === "done" && !wasDone) {
            celebrate();
        }
        update();
    });

    return select;
}

function renderHome(): void {
    listCards.replaceChildren();
    let inputToFocus: HTMLInputElement | undefined;

    for (const taskList of lists) {
        const card = document.createElement("li");
        card.className = "list-card";

        if (taskList.id === renamingListId) {
            const nameInput = document.createElement("input");
            nameInput.type = "text";
            nameInput.value = taskList.name;
            nameInput.setAttribute("aria-label", "Edit list name");
            nameInput.addEventListener("keydown", (event) => {
                if (event.key === "Enter") {
                    saveListRename(taskList.id, nameInput.value);
                } else if (event.key === "Escape") {
                    cancelListRename();
                }
            });

            card.append(
                nameInput,
                createButton("✓", "Save list name", () =>
                    saveListRename(taskList.id, nameInput.value),
                ),
                createButton("↩", "Cancel renaming", cancelListRename),
            );
            inputToFocus = nameInput;
        } else if (taskList.id === confirmingDeleteId) {
            const count = taskList.tasks.length;
            const question = document.createElement("span");
            question.className = "title";
            question.textContent = `Delete "${taskList.name}" and its ${count} ${count === 1 ? "task" : "tasks"}?`;

            const confirmButton = createButton("Delete", `Confirm deleting ${taskList.name}`, () => {
                deleteList(lists, taskList.id);
                confirmingDeleteId = undefined;
                homeMessage.textContent = `List deleted: ${taskList.name}`;
                update();
            });
            confirmButton.className = "danger";

            const cancelButton = createButton("Cancel", "Cancel deleting", () => {
                confirmingDeleteId = undefined;
                render();
            });
            cancelButton.className = "secondary";

            card.append(question, confirmButton, cancelButton);
        } else {
            const { done, total } = getProgress(taskList);

            const openButton = document.createElement("button");
            openButton.type = "button";
            openButton.className = "card-open";
            openButton.addEventListener("click", () => openList(taskList.id));

            const name = document.createElement("span");
            name.className = "card-name";
            name.textContent = taskList.name;

            const progressText = document.createElement("span");
            progressText.className = "card-progress";
            progressText.textContent = total === 0 ? "No tasks yet" : `${done} of ${total} done`;

            openButton.append(name, progressText);

            if (total > 0) {
                const bar = document.createElement("progress");
                bar.max = total;
                bar.value = done;
                openButton.append(bar);
            }

            card.append(
                openButton,
                createButton("✎", `Rename ${taskList.name}`, () => startListRename(taskList.id)),
                createButton("🗑", `Delete ${taskList.name}`, () => startListDelete(taskList.id)),
            );
        }

        listCards.append(card);
    }

    inputToFocus?.focus();
    inputToFocus?.select();

    homeSummary.textContent =
        lists.length === 0
            ? "No lists yet. Create your first one above."
            : `${lists.length} ${lists.length === 1 ? "list" : "lists"}`;
}

function renderListView(taskList: TaskList): void {
    listTitle.textContent = taskList.name;
    taskListElement.replaceChildren();
    let inputToFocus: HTMLInputElement | undefined;

    for (const task of taskList.tasks) {
        const item = document.createElement("li");
        item.className = `status-${task.status}`;

        if (task.id === editingTaskId) {
            const editInput = document.createElement("input");
            editInput.type = "text";
            editInput.value = task.title;
            editInput.setAttribute("aria-label", "Edit task title");
            editInput.addEventListener("keydown", (event) => {
                if (event.key === "Enter") {
                    saveEdit(taskList, task.id, editInput.value);
                } else if (event.key === "Escape") {
                    cancelEdit();
                }
            });

            item.append(
                editInput,
                createButton("✓", "Save title", () => saveEdit(taskList, task.id, editInput.value)),
                createButton("↩", "Cancel editing", cancelEdit),
            );
            inputToFocus = editInput;
        } else {
            const title = document.createElement("span");
            title.className = "title";
            title.textContent = task.title;
            title.addEventListener("dblclick", () => startEdit(task.id));

            item.append(
                title,
                createStatusSelect(taskList, task),
                createButton("✎", `Edit ${task.title}`, () => startEdit(task.id)),
                createButton("🗑", `Remove ${task.title}`, () => {
                    removeTaskById(taskList.tasks, task.id);
                    update();
                }),
            );
        }

        taskListElement.append(item);
    }

    inputToFocus?.focus();
    inputToFocus?.select();

    summary.textContent =
        taskList.tasks.length === 0
            ? "No tasks available."
            : STATUSES.map((status) => {
                  const count = taskList.tasks.filter((task) => task.status === status).length;
                  return `${count} ${STATUS_LABELS[status].toLowerCase()}`;
              }).join(" · ");
}

function render(): void {
    const taskList = getOpenList();
    homeView.hidden = taskList !== undefined;
    listView.hidden = taskList === undefined;

    if (taskList) {
        renderListView(taskList);
    } else {
        renderHome();
    }
}

function update(): void {
    saveLists();
    render();
}

// ---------- Events ----------

listForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const result = createList(lists, listInput.value);
    homeMessage.textContent = formatCreateListResult(result);

    if (result.status === "created") {
        listInput.value = "";
    }
    update();
    listInput.focus();
});

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const taskList = getOpenList();
    if (!taskList) {
        return;
    }

    const result = addTask(taskList.tasks, input.value);
    message.textContent = formatAddResult(result);

    if (result.status === "added") {
        input.value = "";
    }
    update();
    input.focus();
});

backButton.addEventListener("click", goHome);
window.addEventListener("hashchange", showRoute);

soundToggle.checked = loadSoundSetting();
soundToggle.addEventListener("change", () => {
    saveSoundSetting(soundToggle.checked);
    if (soundToggle.checked) {
        playSuccessSound(); // a preview, and it unlocks audio on phones
    }
});

showRoute();