import { isStatus, STATUS_LABELS, STATUSES } from "../models/task.js";
import type { Status, Task } from "../models/task.js";
import {
    addTask,
    removeTaskById,
    renameTask,
    setTaskStatus,
} from "../services/taskService.js";
import { formatAddResult, formatRenameResult } from "../ui/taskPrinter.js";

const TASKS_KEY = "task-tracker.tasks";
const SOUND_KEY = "task-tracker.sound";
const PRAISE = ["Great job!", "Nice work!", "Task complete!", "You did it!"];

function getElement<T extends HTMLElement>(id: string): T {
    const element = document.getElementById(id);
    if (!element) {
        throw new Error(`Missing element: #${id}`);
    }
    return element as T;
}

const form = getElement<HTMLFormElement>("add-form");
const input = getElement<HTMLInputElement>("task-input");
const message = getElement<HTMLParagraphElement>("message");
const list = getElement<HTMLUListElement>("task-list");
const summary = getElement<HTMLParagraphElement>("summary");
const soundToggle = getElement<HTMLInputElement>("sound-toggle");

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

function loadTasks(): Task[] {
    try {
        const saved = localStorage.getItem(TASKS_KEY);
        if (!saved) {
            return [];
        }
        const parsed: unknown = JSON.parse(saved);
        if (!Array.isArray(parsed)) {
            return [];
        }
        return parsed
            .map(toTask)
            .filter((task): task is Task => task !== undefined);
    } catch {
        return [];
    }
}

function saveTasks(): void {
    try {
        localStorage.setItem(TASKS_KEY, JSON.stringify(tasks));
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

const tasks: Task[] = loadTasks();
let editingId: number | undefined;
let audioContext: AudioContext | undefined;

// ---------- Celebration ----------

function playSuccessSound(): void {
    if (!soundToggle.checked) {
        return;
    }
    try {
        const context = (audioContext ??= new AudioContext());
        void context.resume();

        // A quick rising C-E-G arpeggio, generated in code (no sound file needed)
        const notes = [523.25, 659.25, 783.99];
        notes.forEach((frequency, i) => {
            const start = context.currentTime + i * 0.12;
            const oscillator = context.createOscillator();
            const gain = context.createGain();

            oscillator.type = "triangle";
            oscillator.frequency.value = frequency;

            gain.gain.setValueAtTime(0.0001, start);
            gain.gain.exponentialRampToValueAtTime(0.25, start + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.35);

            oscillator.connect(gain).connect(context.destination);
            oscillator.start(start);
            oscillator.stop(start + 0.4);
        });
    } catch {
        // Audio not supported or blocked: the visual celebration still works.
    }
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

// ---------- Editing ----------

function startEdit(id: number): void {
    editingId = id;
    message.textContent = "";
    render();
}

function cancelEdit(): void {
    editingId = undefined;
    message.textContent = "";
    render();
}

function saveEdit(id: number, newTitle: string): void {
    const result = renameTask(tasks, id, newTitle);
    if (result === "renamed") {
        editingId = undefined;
        message.textContent = "";
        update();
    } else {
        message.textContent = formatRenameResult(result); // stay in edit mode
    }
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

function createStatusSelect(task: Task): HTMLSelectElement {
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
        setTaskStatus(tasks, task.id, newStatus);
        if (newStatus === "done" && !wasDone) {
            celebrate();
        }
        update();
    });

    return select;
}

function render(): void {
    list.replaceChildren();
    let inputToFocus: HTMLInputElement | undefined;

    for (const task of tasks) {
        const item = document.createElement("li");
        item.className = `status-${task.status}`;

        if (task.id === editingId) {
            const editInput = document.createElement("input");
            editInput.type = "text";
            editInput.value = task.title;
            editInput.setAttribute("aria-label", "Edit task title");
            editInput.addEventListener("keydown", (event) => {
                if (event.key === "Enter") {
                    saveEdit(task.id, editInput.value);
                } else if (event.key === "Escape") {
                    cancelEdit();
                }
            });

            item.append(
                editInput,
                createButton("✓", "Save title", () => saveEdit(task.id, editInput.value)),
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
                createStatusSelect(task),
                createButton("✎", `Edit ${task.title}`, () => startEdit(task.id)),
                createButton("🗑", `Remove ${task.title}`, () => {
                    removeTaskById(tasks, task.id);
                    update();
                }),
            );
        }

        list.append(item);
    }

    inputToFocus?.focus();
    inputToFocus?.select();

    summary.textContent =
        tasks.length === 0
            ? "No tasks available."
            : STATUSES.map((status) => {
                  const count = tasks.filter((task) => task.status === status).length;
                  return `${count} ${STATUS_LABELS[status].toLowerCase()}`;
              }).join(" · ");
}

function update(): void {
    saveTasks();
    render();
}

// ---------- Events ----------

form.addEventListener("submit", (event) => {
    event.preventDefault();

    const result = addTask(tasks, input.value);
    message.textContent = formatAddResult(result);

    if (result.status === "added") {
        input.value = "";
    }
    update();
    input.focus();
});

soundToggle.checked = loadSoundSetting();
soundToggle.addEventListener("change", () => {
    saveSoundSetting(soundToggle.checked);
    if (soundToggle.checked) {
        // playSuccessSound(); // a preview, and it unlocks audio on phones
        new Audio("../Little splash 1.wav").play()
    }
});

render();