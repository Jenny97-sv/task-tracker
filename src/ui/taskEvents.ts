import { validateTask, addTask, getTaskById, updateTask, initializeTasks } from "../services/taskService.js";
import { renderApp, showFormError, closeTaskForm, openTaskForm } from "./taskRenderer.js";
import { getEditingTask, tasks } from "../models/task.js"
import { fetchExampleTasks } from "../api.js";
import { saveTasks } from "../storage/storage.js";

export function initializeFormEvents(): void {
    const newTaskButton = document.querySelector<HTMLButtonElement>("#new-task-button");
    const formSection = document.querySelector<HTMLElement>("#task-form-section");

    const form = document.querySelector<HTMLFormElement>("#task-form");

    const titleInput = document.querySelector<HTMLInputElement>("#task-title");
    const descriptionInput = document.querySelector<HTMLTextAreaElement>("#task-description");
    const priorityInput  = document.querySelector<HTMLSelectElement>("#task-priority");
    const estimatedMinutesInput = document.querySelector<HTMLInputElement>("#task-estimated-minutes");
    const cancelTaskButton = document.querySelector<HTMLButtonElement>("#cancel-task-button");

    if (newTaskButton && formSection) {
        newTaskButton.disabled = false;
        newTaskButton.addEventListener("click", () => {
            openTaskForm();
        });
    }

    if (cancelTaskButton) {
        cancelTaskButton.addEventListener("click", closeTaskForm);
    }

    if (
        form && 
        titleInput &&  
        descriptionInput &&  
        priorityInput &&
        estimatedMinutesInput) {
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            
            // Clear previous error message
            showFormError("");

            const title = titleInput.value;
            const description = descriptionInput.value;
            const priority = priorityInput.value;
            const estimatedMinutes = estimatedMinutesInput.valueAsNumber;

            if (priority !== "low" && priority !== "medium" && priority !== "high") {
                showFormError("Invalid priority!");
                return;
            }

            // Validate task
            const validationError = validateTask(title, estimatedMinutes);
            if (validationError !== null) {
                showFormError(validationError);
                return;
            }

            const editingTaskId = getEditingTask(); 

            if (editingTaskId !== null) {
                const existingTask = getTaskById(editingTaskId);
                if (!existingTask) {
                    showFormError("Task not found!");
                    return;
                }
                updateTask(editingTaskId, title, priority, estimatedMinutes, description);
            }
            else {
                const task = addTask(title, priority, estimatedMinutes, description);
                if (!task) {
                    showFormError("Could not create task!");
                    return;
                }
            }

            closeTaskForm();

            renderApp();
        });
    }

}

export function initializeEvents(): void {
    const searchInput = document.querySelector<HTMLInputElement>("#task-search");
    const statusFilter = document.querySelector<HTMLSelectElement>("#status-filter");
    const priorityFilter = document.querySelector<HTMLSelectElement>("#priority-filter");

    if (searchInput) {
        searchInput.disabled = false;
        searchInput.addEventListener("input", renderApp);
    }
    if (statusFilter) {
        statusFilter.disabled = false;
        statusFilter.addEventListener("change", renderApp);
    }
    if (priorityFilter) {
        priorityFilter.disabled = false,
        priorityFilter.addEventListener("change", renderApp);
    }
}

export function initializeExampleTasksEvents(): void {
    const fetchButton = document.querySelector<HTMLButtonElement>("#load-example-tasks-button");
    const message = document.querySelector<HTMLSpanElement>("#feedback-message");

    if (!fetchButton) {
        return;
    }

    const showMessage = (text:string): void => {
        if (message) {
            message.textContent = text;
        }
    }

    fetchButton.addEventListener("click", async() => {
        showMessage("");

        if (tasks.length > 0) {
            showMessage("You already have tasks, so example tasks were not loaded");
            return;
        }

        fetchButton.disabled = true;
        fetchButton.textContent = "Loading...";

        try {
            const exampleTasks = await fetchExampleTasks();

            if (tasks.length > 0) {
                showMessage("Tasks were added while loading, so example tasks were skipped");
                return;
            }

            if (!saveTasks(exampleTasks)) {
                throw new Error("Could not save example tasks");
            }

            initializeTasks();
            renderApp();
            showMessage("Example tasks loaded successfully");
        } catch (error) {
            console.error(error);
            showMessage("Could not load example tasks.");
        } finally {
            fetchButton.disabled = true;
            fetchButton.textContent = "Load example tasks";
        }
    });
}