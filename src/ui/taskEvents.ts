import { renderApp } from "./taskRenderer.js";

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