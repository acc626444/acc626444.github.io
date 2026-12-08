// The current state of the interface is shown here.

export const state = {
    group: "all",
    filter: null,
    knownTags: [],
    loading: false,
};


export function currentFilters() {
    return state.group !== "all" && state.filter ? { [state.group]: state.filter } : {};
}


export function rememberTags(stations) {
    const tags = new Set(state.knownTags);
    for (const station of stations) {
        station.tags.forEach((tag) => tags.add(tag));
    }
    state.knownTags = [...tags].sort();
}