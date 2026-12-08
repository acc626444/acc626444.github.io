import { elements } from "./elements.js";
import { state } from "./state.js";
import { GROUP_NAMES, optionsForGroup } from "./options.js";

// Draws the group buttons and the option buttons for the chosen group.

export function renderGroupButtons() {
    for (const button of elements.groupButtons) {
        button.setAttribute("aria-pressed", String(button.dataset.group === state.group));
    }
}

export function renderOptions(onSelect) {
    const container = elements.optionContainer;
    const focusedValue = container.contains(document.activeElement)
        ? document.activeElement.dataset.value
        : null;
    container.replaceChildren();

    if (state.group === "all") {
        container.hidden = true;
        return;
    }
    container.hidden = false;
    container.setAttribute("aria-label", `Choose ${GROUP_NAMES[state.group]}`);

    const options = optionsForGroup(state.group, state.knownTags);
    if (options.length === 0) {
        container.append(createNote("No tags found yet. Choose All or Refresh to load them."));
        return;
    }

    for (const option of options) {
        const button = createOptionButton(option, onSelect);
        container.append(button);
        if (option.value === focusedValue) {
            button.focus();
        }
    }
}

function createOptionButton(option, onSelect) {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = option.label;
    button.dataset.value = option.value;
    button.setAttribute("aria-pressed", String(option.value === state.filter));
    button.setAttribute("aria-disabled", String(state.loading));
    button.addEventListener("click", () => onSelect(option.value));
    return button;
}

function createNote(text) {
    const note = document.createElement("p");
    note.className = "note";
    note.textContent = text;
    return note;
}