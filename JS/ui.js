import { debounce } from "./utils.js";
import {
  parseDeckListText,
  refreshDeckPanels,
  renderFromList,
  shuffleIntoDeck,
  setAsideSix,
} from "./deck.js";
import { drawFromDeck, updateDeckCounters } from "./board.js";
import { performSearch, loadMore, pushResultToPool } from "./search.js";
import { saveAll } from "./storage.js";

export function wireUI(state) {
  // Search
  const input = document.getElementById("search-input");
  const searchBtn = document.getElementById("search-btn");
  const loadMoreBtn = document.getElementById("load-more");

  const runSearch = async () => {
    state.search.term = input.value.trim();
    state.search.page = 1;
    await performSearch(state, { reset: true });
  };

  input.addEventListener("input", debounce(runSearch, 350));
  searchBtn.addEventListener("click", runSearch);
  loadMoreBtn.addEventListener("click", () => loadMore(state));

  // API settings UI
  const apiSrc = document.getElementById("api-source");
  const apiKey = document.getElementById("api-key");
  const apiSave = document.getElementById("api-save");
  if (apiSrc && apiKey && apiSave) {
    apiSrc.value = state.settings.api.source;
    apiKey.value = state.settings.api.key || "";
    apiSave.addEventListener("click", () => {
      state.settings.api.source = apiSrc.value;
      state.settings.api.key = apiKey.value.trim();
      saveAll(state);
      alert("API settings saved.");
    });
  }

  // Deck controls
  document.getElementById("btn-shuffle").addEventListener("click", () => {
    shuffleIntoDeck(state);
    updateDeckCounters(state);
    saveAll(state);
  });

  document.getElementById("btn-set-aside-6").addEventListener("click", () => {
    setAsideSix(state);
    refreshDeckPanels(state);
    updateDeckCounters(state);
    saveAll(state);
  });

  document.getElementById("btn-draw").addEventListener("click", () => {
    drawFromDeck(state);
    updateDeckCounters(state);
    saveAll(state);
  });

  // Export / Import
  document.getElementById("btn-export").addEventListener("click", () => {
    const lines = [];
    for (const [, entry] of state.pool.entries()) {
      const { meta, count } = entry;
      lines.push(
        `${count} ${meta.name} ${meta.set || meta.setId || ""} ${
          meta.number ?? ""
        }`.trim()
      );
    }
    const blob = new Blob([lines.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "deck.txt";
    a.click();
    URL.revokeObjectURL(url);
  });

  document
    .getElementById("import-file")
    .addEventListener("change", async (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const text = await file.text();
      await parseDeckListText(state, text);
      refreshDeckPanels(state);
      renderFromList(state);
      saveAll(state);
    });

  // Reset
  document.getElementById("btn-reset").addEventListener("click", () => {
    if (!confirm("Reset all state?")) return;
    localStorage.removeItem("playtester_v1");
    location.reload();
  });

  // Listen for “add to pool” from search results
  state.emitter.on("add-to-pool", ({ meta, n = 1 }) => {
    pushResultToPool(state, meta, n);
    refreshDeckPanels(state);
    renderFromList(state);
    saveAll(state);
  });
}
